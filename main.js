/**
 * MAIN.JS — Архитектурное ядро приложения (Supabase Edition).
 */

// 1. Инициализация Supabase
const SUPABASE_URL = 'https://zyrwlqtrdmyzrezzjgba.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5cndscXRyZG15enJlenpqZ2JhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5MDUyNjAsImV4cCI6MjEwMDQ4MTI2MH0.6AvQ2zasUlYkioJOEf_lm92aWxb6EmScmbFrCxW2SaQ';

window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Глобальное состояние приложения
window.APP_STATE = {
    languages: [],
    words: [],
    examples: []
};

// DOM Элементы
const mainContainer = document.getElementById('main-container');
const connectionStatus = document.getElementById('connection-status');
const navButtons = document.querySelectorAll('.nav-btn');

document.addEventListener('DOMContentLoaded', async () => {
    setupNavigationListeners();
    await initApp();
});

/**
 * Загрузка всех необходимых данных из Supabase за один параллельный запрос
 */
async function initApp() {
    updateConnectionStatus('checking', 'Загрузка...');
    
    try {
        const startTime = performance.now();

        // Параллельно запрашиваем данные из 3 основных таблиц
        const [langRes, wordsRes, examplesRes] = await Promise.all([
            window.supabaseClient.from('languages').select('*'),
            window.supabaseClient.from('words').select('*'),
            window.supabaseClient.from('examples').select('*')
        ]);

        if (langRes.error) throw langRes.error;
        if (wordsRes.error) throw wordsRes.error;
        if (examplesRes.error) throw examplesRes.error;

        // Заполняем глобальное состояние
        window.APP_STATE.languages = langRes.data || [];
        window.APP_STATE.words = wordsRes.data || [];
        window.APP_STATE.examples = examplesRes.data || [];

        const duration = (performance.now() - startTime).toFixed(0);
        console.log(`⚡ Данные загружены из Supabase за ${duration} мс!`);

        updateConnectionStatus('online', 'БД Online');
        
        // Вызываем функции отрисовки списков, если они объявлены в других модулях
        if (typeof window.renderLanguageList === 'function') window.renderLanguageList();
        if (typeof window.populateLanguageSelects === 'function') window.populateLanguageSelects();
        
        // Отрисовка текущего активного экрана
        const activeNav = document.querySelector('.nav-btn.active');
        if (activeNav) {
            switchScreen(activeNav.dataset.screen);
        } else {
            // По умолчанию открываем приборную панель
            switchScreen('dashboard');
        }

    } catch (error) {
        console.error('Ошибка работы с Supabase:', error);
        updateConnectionStatus('offline', 'Ошибка БД');
    }
}

/**
 * Переключатель экранов приложения
 * @param {string} screenName - Имя экрана ('dashboard', 'cards', 'dictionary', 'add')
 */
function switchScreen(screenName) {
    if (!mainContainer) return;
    mainContainer.innerHTML = ''; // Очистка рабочей зоны

    switch (screenName) {
        case 'dashboard':
            if (typeof window.initDashboard === 'function') {
                window.initDashboard(mainContainer);
            } else {
                mainContainer.innerHTML = '<p class="empty-notify">Модуль приборной панели не найден.</p>';
            }
            break;

        case 'cards':
            if (typeof window.initCards === 'function') {
                // Передаем сгенерированный массив слов из глобального состояния Supabase
                window.initCards(mainContainer, window.APP_STATE.words);
            } else {
                mainContainer.innerHTML = '<p class="empty-notify">Модуль интервальных карточек скоро будет подключен...</p>';
            }
            break;

        case 'dictionary':
            if (typeof window.initDictionary === 'function') {
                window.initDictionary(mainContainer);
            } else {
                mainContainer.innerHTML = '<p class="empty-notify">Модуль полного словаря в разработке...</p>';
            }
            break;

        case 'add':
            if (typeof window.initAddScreen === 'function') {
                window.initAddScreen(mainContainer);
            } else {
                mainContainer.innerHTML = '<p class="empty-notify">Модуль добавления слов не найден.</p>';
            }
            break;

        default:
            mainContainer.innerHTML = '<p class="empty-notify">Экран не найден.</p>';
    }
}

/**
 * Настройка обработчиков кликов по нижней/верхней навигационной панели
 */
function setupNavigationListeners() {
    if (!navButtons || navButtons.length === 0) return;

    navButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetBtn = e.currentTarget;
            const screenName = targetBtn.dataset.screen;

            if (!screenName) return;

            // Обновляем визуальный активный класс на кнопках
            navButtons.forEach(b => b.classList.remove('active'));
            targetBtn.classList.add('active');

            // Переключаем экран
            switchScreen(screenName);
        });
    });
}

/**
 * Управление бейджем статуса подключения
 * @param {string} status - Статус ('online', 'offline', 'checking', 'sync')
 * @param {string} text - Отображаемый текст
 */
function updateConnectionStatus(status, text) {
    if (!connectionStatus) return;

    connectionStatus.className = `status-badge ${status}`;
    connectionStatus.textContent = text || status;
}

// Экспортируем функции в глобальную область видимости window
window.initApp = initApp;
window.switchScreen = switchScreen;
window.updateConnectionStatus = updateConnectionStatus;
