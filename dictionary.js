/**
 * DICTIONARY.JS — Модуль словаря.
 * Отвечает за быстрый поиск, фильтрацию по языкам и вывод списка всех слов из Supabase.
 */

// Глобальное состояние конкретно для этого модуля
const DictionaryState = {
    selectedLang: 'all',
    searchQuery: ''
};

/**
 * Главная функция инициализации экрана словаря
 * @param {HTMLElement} container — куда рендерить словарь
 */
function initDictionary(container) {
    const realLanguages = window.APP_STATE?.languages || [];

    container.innerHTML = `
        <div class="dictionary-controls">
            <div class="search-wrapper">
                <input type="text" id="dict-search" placeholder="Поиск слова, перевода, транскрипции или ассоциации..." value="${DictionaryState.searchQuery}">
            </div>
            <div class="lang-filter-wrapper">
                <select id="dict-lang-filter" class="minimal-select">
                    <option value="all" ${DictionaryState.selectedLang === 'all' ? 'selected' : ''}>Все языки</option>
                    ${realLanguages.map(lang => `
                        <option value="${lang.ID}" ${DictionaryState.selectedLang === lang.ID ? 'selected' : ''}>${lang.Language_Name} (${lang.Language_Code || lang.ID})</option>
                    `).join('')}
                </select>
            </div>
        </div>
        <div id="dictionary-list" class="dictionary-list"></div>
    `;

    renderDictionaryList();
    setupDictionaryListeners();
}

/**
 * Фильтрует базу данных из window.APP_STATE и отрисовывает карточки словаря
 */
function renderDictionaryList() {
    const listContainer = document.getElementById('dictionary-list');
    if (!listContainer) return;

    const words = window.APP_STATE?.words || [];
    const languages = window.APP_STATE?.languages || [];

    const query = DictionaryState.searchQuery.toLowerCase().trim();
    const langFilter = DictionaryState.selectedLang;

    // Фильтруем реальный массив слов из базы данных
    const filteredWords = words.filter(item => {
        // 1. Фильтр по языку
        if (langFilter !== 'all' && item.Lang_ID !== langFilter) return false;

        // 2. Фильтр по поисковому запросу
        if (query) {
            const inWord = item.Word ? item.Word.toLowerCase().includes(query) : false;
            const inTranslation = item.Translation ? item.Translation.toLowerCase().includes(query) : false;
            const inTrans = item.Transcription ? item.Transcription.toLowerCase().includes(query) : false;
            const inAssoc = item.Association ? item.Association.toLowerCase().includes(query) : false;
            const inVariations = item.Variations ? item.Variations.toLowerCase().includes(query) : false;
            const inSource = item.Source ? item.Source.toLowerCase().includes(query) : false;
            const inComment = item.Comment ? item.Comment.toLowerCase().includes(query) : false;
            const inFolder = item.Folder ? item.Folder.toLowerCase().includes(query) : false;

            // Поиск по кросс-языковым эквивалентам с тем же Concept_ID
            const relatedConceptWords = words.filter(w => w.Concept_ID && w.Concept_ID === item.Concept_ID);
            const inRelatedWords = relatedConceptWords.some(rw => 
                (rw.Word && rw.Word.toLowerCase().includes(query)) ||
                (rw.Translation && rw.Translation.toLowerCase().includes(query))
            );

            return inWord || inTranslation || inTrans || inAssoc || inVariations || inSource || inComment || inFolder || inRelatedWords;
        }

        return true;
    });

    // Если ничего не нашли
    if (filteredWords.length === 0) {
        listContainer.innerHTML = `<p class="loading-text" style="text-align: center; color: #888; padding: 20px;">Ничего не найдено</p>`;
        return;
    }

    // Рендерим результаты
    listContainer.innerHTML = filteredWords.map(item => {
        const langObj = languages.find(l => l.ID === item.Lang_ID);
        const langName = langObj ? langObj.Language_Name : item.Lang_ID;
        const langCode = (langObj?.Language_Code || item.Lang_ID || '').toUpperCase();

        return `
            <div class="dict-item" data-concept="${item.Concept_ID || ''}">
                <div class="dict-item-main" style="display: flex; justify-content: space-between; align-items: center;">
                    <div style="display: flex; gap: 8px; align-items: baseline;">
                        <span class="dict-word" style="font-weight: bold; font-size: 1.1rem;">${item.Word}</span>
                        ${item.Transcription ? `<span class="dict-trans" style="color: #666; font-size: 0.9rem;">[${item.Transcription}]</span>` : ''}
                    </div>
                    <span class="dict-lang-tag" style="font-size: 0.75rem; background: #e2e8f0; padding: 2px 6px; border-radius: 4px; font-weight: 600;">${langCode}</span>
                </div>

                ${item.Translation ? `
                    <div class="dict-item-details" style="margin-top: 4px; color: #334155;">
                        <span class="dict-ru-trans">${item.Translation}</span>
                    </div>
                ` : ''}

                ${item.Association ? `<div class="dict-assoc-preview" style="font-size: 0.85rem; color: #d97706; margin-top: 4px;">💡 ${item.Association}</div>` : ''}
                
                ${item.Source ? `<div class="dict-source-preview" style="font-size: 0.8rem; color: #64748b; margin-top: 2px;">📖 ${item.Source}</div>` : ''}
            </div>
        `;
    }).join('');
}

/**
 * Следит за вводом текста и выбором языка
 */
function setupDictionaryListeners() {
    const searchInput = document.getElementById('dict-search');
    const langSelect = document.getElementById('dict-lang-filter');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            DictionaryState.searchQuery = e.target.value;
            renderDictionaryList();
        });
    }

    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            DictionaryState.selectedLang = e.target.value;
            renderDictionaryList();
        });
    }

    // Клик по элементу словаря
    const listContainer = document.getElementById('dictionary-list');
    if (listContainer) {
        listContainer.addEventListener('click', (e) => {
            const dictItem = e.target.closest('.dict-item');
            if (!dictItem) return;
            
            const conceptId = dictItem.dataset.concept;
            console.log(`🔍 [dictionary.js] Выбран концепт: ${conceptId}`);
        });
    }
}

// Экспортируем функцию в глобальную область видимости
window.initDictionary = initDictionary;
