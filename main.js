/**
 * MAIN.JS — Архитектурное ядро, роутер экранов, переключатель режимов (ПК / Смартфон)
 * и синхронизация с Supabase по нажатию на индикатор статуса Online.
 */

const SUPABASE_URL = 'https://vsrllifbkfiisiiryxmx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_zyjr2NAmg9qUB37jsqGNCQ_MRNs1fqT';

window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

window.APP_STATE = {
    languages: [],
    concepts: [],
    words: [],
    examples: [],
    works: [],
    parallel_units: [],
    unit_tokens: [],
    indexes: null,
    activeScreen: 'dashboard',
    routeParams: {},
    viewMode: localStorage.getItem('ml_view_mode') || 'auto'
};

let activeScreenCleanup = null;

const SCREEN_TITLES = {
    dashboard: 'Главная',
    cards: 'Облака концептов',
    dictionary: 'Словарь',
    add: 'Быстрый ввод',
    reader: 'Корпус и Учебник'
};

document.addEventListener('DOMContentLoaded', async () => {
    initViewModeController();
    setupNavigationListeners();
    setupGlobalHotkeys();

    const cached = await window.LocalCache.loadSnapshot();
    if (cached && Array.isArray(cached.words) && cached.words.length > 0) {
        Object.assign(window.APP_STATE, cached);
        window.DataStore.rebuildIndexes();
        updateConnectionStatus('sync', 'Синхронизация...');
        switchScreen(window.APP_STATE.activeScreen);
    }

    await syncWithSupabase(false);
});

function registerScreenCleanup(fn) {
    activeScreenCleanup = fn;
}

async function syncWithSupabase(showToastOnFinish = false) {
    updateConnectionStatus('sync', 'Синхронизация...');
    const t0 = performance.now();

    try {
        const [languages, concepts, words, examples, works, parallel_units, unit_tokens] = await Promise.all([
            window.DataStore.fetchAllTableRows('languages', window.Normalizer.language),
            window.DataStore.fetchAllTableRows('concepts', window.Normalizer.concept),
            window.DataStore.fetchAllTableRows('words', window.Normalizer.word),
            window.DataStore.fetchAllTableRows('examples', window.Normalizer.example),
            window.DataStore.fetchAllTableRows('works', window.Normalizer.work),
            window.DataStore.fetchAllTableRows('parallel_units', window.Normalizer.unit),
            window.DataStore.fetchAllTableRows('unit_tokens', window.Normalizer.token)
        ]);

        window.APP_STATE.languages = languages;
        window.APP_STATE.concepts = concepts;
        window.APP_STATE.words = words;
        window.APP_STATE.examples = examples;
        window.APP_STATE.works = works;
        window.APP_STATE.parallel_units = parallel_units;
        window.APP_STATE.unit_tokens = unit_tokens;

        window.DataStore.rebuildIndexes();
        await window.LocalCache.saveSnapshot(window.APP_STATE);

        const ms = (performance.now() - t0).toFixed(0);
        updateConnectionStatus('online', 'Online');
        if (showToastOnFinish) {
            window.UI.toast(`Синхронизировано за ${ms} мс`, 'success');
        }

        switchScreen(window.APP_STATE.activeScreen, window.APP_STATE.routeParams);
    } catch (err) {
        console.error('[main.js] Ошибка синхронизации с Supabase:', err);
        updateConnectionStatus('offline', 'Offline');
        if (showToastOnFinish) {
            window.UI.toast('Нет связи с БД (локальный кэш)', 'error');
        }
        if (!window.APP_STATE.indexes) {
            window.DataStore.rebuildIndexes();
            switchScreen(window.APP_STATE.activeScreen);
        }
    }
}

function switchScreen(screenName, params = {}) {
    const mainContainer = document.getElementById('main-container');
    if (!mainContainer) return;

    if (window.SmartKeyboard && window.SmartKeyboard.isOpen()) {
        window.SmartKeyboard.close();
    }

    if (typeof activeScreenCleanup === 'function') {
        try {
            activeScreenCleanup();
        } catch (e) {
            console.warn('[main.js] Ошибка очистки:', e);
        }
        activeScreenCleanup = null;
    }

    window.APP_STATE.activeScreen = screenName;
    window.APP_STATE.routeParams = params || {};

    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.screen === screenName);
    });

    const titleEl = document.getElementById('header-screen-title');
    if (titleEl) titleEl.textContent = SCREEN_TITLES[screenName] || 'Multilingua';

    mainContainer.innerHTML = '';

    switch (screenName) {
        case 'dashboard':
            if (typeof window.initDashboard === 'function') window.initDashboard(mainContainer, params);
            break;
        case 'cards':
            if (typeof window.initCards === 'function') window.initCards(mainContainer, params);
            break;
        case 'dictionary':
            if (typeof window.initDictionary === 'function') window.initDictionary(mainContainer, params);
            break;
        case 'add':
            if (typeof window.initAddScreen === 'function') window.initAddScreen(mainContainer, params);
            break;
        case 'reader':
            if (typeof window.initReader === 'function') window.initReader(mainContainer, params);
            break;
        default:
            mainContainer.innerHTML = '<p class="empty-notify">Экран не найден.</p>';
    }
}

function initViewModeController() {
    const simBar = document.getElementById('debug-simulator-bar');
    const toggleSidebarBtn = document.getElementById('toggle-mobile-sim-btn');
    const toggleHeaderBtn = document.getElementById('header-sim-switch-btn');
    const exitSimBtn = document.getElementById('exit-mobile-sim-btn');
    const deviceSelect = document.getElementById('sim-device-select');

    const applyMode = (mode) => {
        window.APP_STATE.viewMode = mode;
        localStorage.setItem('ml_view_mode', mode);

        const isSim = mode === 'sim-mobile' && window.innerWidth >= 860;
        document.body.classList.toggle('sim-mobile', isSim);
        if (simBar) simBar.classList.toggle('hidden', !isSim);

        setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
    };

    if (deviceSelect) {
        deviceSelect.onchange = () => {
            const [w, h] = deviceSelect.value.split('x');
            document.documentElement.style.setProperty('--sim-width', `${w}px`);
            document.documentElement.style.setProperty('--sim-height', `${h}px`);
            setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
        };
    }

    if (toggleSidebarBtn) toggleSidebarBtn.onclick = () => applyMode('sim-mobile');
    if (toggleHeaderBtn) toggleHeaderBtn.onclick = () => applyMode('sim-mobile');
    if (exitSimBtn) exitSimBtn.onclick = () => applyMode('auto');

    window.addEventListener('resize', () => {
        if (window.innerWidth < 860 && document.body.classList.contains('sim-mobile')) {
            document.body.classList.remove('sim-mobile');
            if (simBar) simBar.classList.add('hidden');
        }
    });

    applyMode(window.APP_STATE.viewMode);
}

function setupNavigationListeners() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.screen;
            if (target) switchScreen(target);
        });
    });

    // Синхронизация БД по нажатию на правую верхнюю кнопку статуса "Online"
    const statusBtn = document.getElementById('connection-status');
    if (statusBtn) {
        statusBtn.onclick = () => syncWithSupabase(true);
    }
}

function setupGlobalHotkeys() {
    window.addEventListener('keydown', (e) => {
        if (e.altKey && !e.ctrlKey && !e.metaKey) {
            const map = { '1': 'dashboard', '2': 'cards', '3': 'dictionary', '4': 'add', '5': 'reader' };
            if (map[e.key]) {
                e.preventDefault();
                switchScreen(map[e.key]);
            }
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            switchScreen('dictionary', { focusSearch: true });
        }
    });
}

function updateConnectionStatus(status, text) {
    const badge = document.getElementById('connection-status');
    if (!badge) return;
    badge.className = `status-badge ${status}`;
    badge.textContent = text;
}

window.initApp = () => syncWithSupabase(false);
window.syncWithSupabase = syncWithSupabase;
window.switchScreen = switchScreen;
window.registerScreenCleanup = registerScreenCleanup;
