/**
 * MAIN.JS — Архитектурное ядро, роутер экранов с контролем очистки памяти (cleanup),
 * переключатель режимов (ПК-Студия / Мобильный отладчик) и синхронизация с Supabase.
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
    viewMode: localStorage.getItem('ml_view_mode') || 'auto' // 'auto' | 'sim-mobile'
};

let activeScreenCleanup = null;

const SCREEN_TITLES = {
    dashboard: 'Главная панель',
    cards: 'Облака концептов',
    dictionary: 'Мультиязыковой словарь',
    add: 'Быстрый ввод и связывание',
    reader: 'Параллельный корпус и разговорник'
};

document.addEventListener('DOMContentLoaded', async () => {
    initViewModeController();
    setupNavigationListeners();
    setupGlobalHotkeys();

    // 1. Мгновенный старт из локального кэша IndexedDB (0 мс ожидания)
    const cached = await window.LocalCache.loadSnapshot();
    if (cached && Array.isArray(cached.words) && cached.words.length > 0) {
        Object.assign(window.APP_STATE, cached);
        window.DataStore.rebuildIndexes();
        updateConnectionStatus('sync', 'Кэш • Синхронизация...');
        switchScreen(window.APP_STATE.activeScreen);
    }

    // 2. Фоновая полная синхронизация с Supabase
    await syncWithSupabase(false);
});

/**
 * Регистрация функции очистки для текущего экрана (остановка Canvas rAF, снятие слушателей window)
 */
function registerScreenCleanup(fn) {
    activeScreenCleanup = fn;
}

/**
 * Полная пагинированная синхронизация с БД Supabase
 */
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
        updateConnectionStatus('online', `Online (${words.length})`);
        if (showToastOnFinish) {
            window.UI.toast(`Синхронизировано за ${ms} мс (${words.length} слов)`, 'success');
        }

        switchScreen(window.APP_STATE.activeScreen, window.APP_STATE.routeParams);
    } catch (err) {
        console.error('[main.js] Ошибка синхронизации с Supabase:', err);
        updateConnectionStatus('offline', 'Offline (Кэш)');
        if (showToastOnFinish) {
            window.UI.toast('Не удалось связаться с Supabase. Работаем с локальным кэшем.', 'error');
        }
        if (!window.APP_STATE.indexes) {
            window.DataStore.rebuildIndexes();
            switchScreen(window.APP_STATE.activeScreen);
        }
    }
}

/**
 * Навигация между экранами с гарантированной очисткой предыдущего модуля
 */
function switchScreen(screenName, params = {}) {
    const mainContainer = document.getElementById('main-container');
    if (!mainContainer) return;

    if (typeof activeScreenCleanup === 'function') {
        try {
            activeScreenCleanup();
        } catch (e) {
            console.warn('[main.js] Ошибка при очистке экрана:', e);
        }
        activeScreenCleanup = null;
    }

    window.APP_STATE.activeScreen = screenName;
    window.APP_STATE.routeParams = params || {};

    // Подсветка активных кнопок одновременно и в сайдбаре ПК, и в мобильном таб-баре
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

/**
 * Контроллер переключения между ПК-студией и Симулятором мобильного вида для отладки
 */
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

        // Сообщаем Canvas-облакам о смене габаритов контейнера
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

    const syncBtn1 = document.getElementById('force-sync-btn');
    const syncBtn2 = document.getElementById('mobile-header-sync-btn');
    if (syncBtn1) syncBtn1.onclick = () => syncWithSupabase(true);
    if (syncBtn2) syncBtn2.onclick = () => syncWithSupabase(true);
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
