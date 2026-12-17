/**
 * DICTIONARY.JS — Высокоскоростной словарь для огромных баз слов (50 000+ записей).
 * - Линейный поиск O(N) по предвычисленным индексам (_searchBlob + _crossBlob)
 * - Порционная виртуализация списка (IntersectionObserver по 60 карточек)
 * - Двухпанельный режим ПК-студии с живым инспектором облака концепта справа
 */

const DictionaryState = {
    selectedLang: 'all',
    selectedLinkFilter: 'all', // 'all' | 'linked' | 'single'
    searchQuery: '',
    filteredResults: [],
    renderedCount: 0,
    batchSize: 60,
    selectedConceptId: null,
    observer: null,
    inspectorCloud: null
};

function initDictionary(container, params = {}) {
    const esc = window.Utils.escapeHTML;
    const languages = window.APP_STATE?.languages || [];

    if (params.langId) DictionaryState.selectedLang = params.langId;

    container.innerHTML = `
        <div class="studio-split-layout">
            <!-- ЛЕВАЯ КОЛОНКА: ПОИСК И ВИРТУАЛИЗИРОВАННЫЙ СПИСОК -->
            <div>
                <div class="dictionary-controls">
                    <div class="search-wrapper">
                        <input type="text" id="dict-search-input"
                               placeholder="Поиск слова, перевода, транскрипции или эквивалента (Ctrl+K)..."
                               value="${esc(DictionaryState.searchQuery)}">
                    </div>
                    <select id="dict-lang-filter" class="minimal-select">
                        <option value="all" ${DictionaryState.selectedLang === 'all' ? 'selected' : ''}>Все языки</option>
                        ${languages.map(l => `<option value="${esc(l.id)}" ${DictionaryState.selectedLang === l.id ? 'selected' : ''}>${esc(l.name)} (${esc(l.code)})</option>`).join('')}
                    </select>
                    <select id="dict-link-filter" class="minimal-select" title="Фильтр связности концептов">
                        <option value="all" ${DictionaryState.selectedLinkFilter === 'all' ? 'selected' : ''}>Все записи</option>
                        <option value="linked" ${DictionaryState.selectedLinkFilter === 'linked' ? 'selected' : ''}>🫧 Связанные (2+ яз.)</option>
                        <option value="single" ${DictionaryState.selectedLinkFilter === 'single' ? 'selected' : ''}>Одиночные (1 яз.)</option>
                    </select>
                </div>

                <div class="dictionary-meta-bar">
                    <span id="dict-results-counter">Найдено: 0</span>
                    <span>Клик — облако связей</span>
                </div>

                <div id="dictionary-list" class="dictionary-list"></div>
                <div id="dict-scroll-sentinel" style="height: 24px;"></div>
            </div>

            <!-- ПРАВАЯ КОЛОНКА (ПК-СТУДИЯ): ИНСПЕКТОР ОБЛАКА КОНЦЕПТА -->
            <div class="studio-panel studio-sticky-panel desktop-only-panel" id="dict-desktop-inspector">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <strong id="inspector-concept-title" style="font-size:0.95rem;">Выберите слово слева</strong>
                    <button type="button" id="inspector-open-full-btn" class="back-link-btn hidden" style="font-size:0.78rem;">На весь экран →</button>
                </div>
                <div id="inspector-cloud-stage" class="cloud-wrapper" style="height:270px; margin-bottom:12px;">
                    <div class="empty-notify">Нажмите на любую словарную карточку, чтобы увидеть её интерактивное мультиязыковое облако.</div>
                </div>
                <div id="inspector-translations-list" style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;"></div>
            </div>
        </div>
    `;

    setupScrollObserver();
    applyDictionaryFilters();
    bindDictionaryListeners();

    if (params.focusSearch) {
        document.getElementById('dict-search-input')?.focus();
    }

    if (typeof window.registerScreenCleanup === 'function') {
        window.registerScreenCleanup(() => {
            if (DictionaryState.observer) {
                DictionaryState.observer.disconnect();
                DictionaryState.observer = null;
            }
            if (DictionaryState.inspectorCloud) {
                DictionaryState.inspectorCloud.destroy();
                DictionaryState.inspectorCloud = null;
            }
        });
    }
}

/**
 * Быстрая линейная фильтрация O(N) без вложенных циклов
 */
function applyDictionaryFilters() {
    const words = window.APP_STATE?.words || [];
    const idx = window.APP_STATE?.indexes;
    const query = DictionaryState.searchQuery.trim().toLowerCase();
    const langFilter = DictionaryState.selectedLang;
    const linkFilter = DictionaryState.selectedLinkFilter;

    DictionaryState.filteredResults = words.filter(item => {
        if (langFilter !== 'all' && item.lang_id !== langFilter) return false;

        if (linkFilter !== 'all' && idx) {
            const groupLen = (idx.wordsByConcept.get(item.concept_id) || []).length;
            if (linkFilter === 'linked' && groupLen < 2) return false;
            if (linkFilter === 'single' && groupLen >= 2) return false;
        }

        if (query) {
            return (item._searchBlob && item._searchBlob.includes(query)) ||
                   (item._crossBlob && item._crossBlob.includes(query));
        }
        return true;
    });

    const counterEl = document.getElementById('dict-results-counter');
    if (counterEl) {
        counterEl.textContent = `Найдено записей: ${DictionaryState.filteredResults.length}`;
    }

    const listEl = document.getElementById('dictionary-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    DictionaryState.renderedCount = 0;

    if (DictionaryState.filteredResults.length === 0) {
        listEl.innerHTML = `<div class="empty-notify">Ничего не найдено по вашему запросу.</div>`;
        return;
    }

    renderNextDictionaryBatch();

    // На ПК автоматически показываем первое найденное облако в правом инспекторе
    if (!isMobileViewportActive() && DictionaryState.filteredResults[0]) {
        inspectConceptOnDesktop(DictionaryState.filteredResults[0].concept_id);
    }
}

function renderNextDictionaryBatch() {
    const listEl = document.getElementById('dictionary-list');
    if (!listEl) return;

    const total = DictionaryState.filteredResults.length;
    if (DictionaryState.renderedCount >= total) return;

    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE?.indexes;
    const slice = DictionaryState.filteredResults.slice(
        DictionaryState.renderedCount,
        DictionaryState.renderedCount + DictionaryState.batchSize
    );

    const fragment = document.createDocumentFragment();

    slice.forEach(item => {
        const siblings = idx ? (idx.wordsByConcept.get(item.concept_id) || []).filter(w => w !== item) : [];
        const langObj = idx?.langMap.get(item.lang_id);
        const fontStyle = langObj?.font ? `style="font-family: ${esc(langObj.font)}, inherit;"` : '';

        const card = document.createElement('div');
        card.className = `dict-item ${DictionaryState.selectedConceptId === item.concept_id ? 'selected' : ''}`;
        card.dataset.cid = item.concept_id;

        card.innerHTML = `
            <div class="dict-item-top">
                <div>
                    <span class="dict-word" ${fontStyle}>${esc(item.word)}</span>
                    ${item.transcription ? `<span class="dict-trans">[${esc(item.transcription)}]</span>` : ''}
                </div>
                <span class="dict-lang-tag">${esc(item.lang_id)}</span>
            </div>

            ${item.translation ? `<div style="font-size:0.88rem; color:var(--text-color); margin-top:3px;">${esc(item.translation)}</div>` : ''}

            ${siblings.length > 0 ? `
                <div class="candidate-pills" style="margin-top:6px;">
                    ${siblings.slice(0, 5).map(s => `<span class="mini-word-pill"><b>${esc(s.lang_id)}</b> ${esc(s.word)}</span>`).join('')}
                    ${siblings.length > 5 ? `<span class="mini-word-pill">+${siblings.length - 5}</span>` : ''}
                </div>
            ` : ''}

            ${item.association ? `<div style="font-size:0.78rem; color:#b45309; margin-top:5px;">💡 ${esc(item.association)}</div>` : ''}
        `;

        fragment.appendChild(card);
    });

    listEl.appendChild(fragment);
    DictionaryState.renderedCount += slice.length;
}

function setupScrollObserver() {
    if (DictionaryState.observer) DictionaryState.observer.disconnect();
    const sentinel = document.getElementById('dict-scroll-sentinel');
    const scrollRoot = document.getElementById('main-scroll-area');
    if (!sentinel) return;

    DictionaryState.observer = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting) {
            renderNextDictionaryBatch();
        }
    }, { root: scrollRoot || null, rootMargin: '220px' });

    DictionaryState.observer.observe(sentinel);
}

function isMobileViewportActive() {
    return document.body.classList.contains('sim-mobile') || window.innerWidth < 860;
}

function inspectConceptOnDesktop(conceptId) {
    const stageEl = document.getElementById('inspector-cloud-stage');
    const listEl = document.getElementById('inspector-translations-list');
    const titleEl = document.getElementById('inspector-concept-title');
    const fullBtn = document.getElementById('inspector-open-full-btn');
    const idx = window.APP_STATE?.indexes;

    if (!stageEl || !idx || !idx.conceptMap.has(conceptId)) return;

    DictionaryState.selectedConceptId = conceptId;
    document.querySelectorAll('#dictionary-list .dict-item').forEach(el => {
        el.classList.toggle('selected', el.dataset.cid === conceptId);
    });

    if (DictionaryState.inspectorCloud) {
        DictionaryState.inspectorCloud.destroy();
        DictionaryState.inspectorCloud = null;
    }

    const concept = idx.conceptMap.get(conceptId);
    if (titleEl) titleEl.textContent = `🫧 Концепт «${concept.anchor_gloss}»`;
    if (fullBtn) {
        fullBtn.classList.remove('hidden');
        fullBtn.onclick = () => window.switchScreen('cards', { conceptId });
    }

    if (typeof window.mountMiniConceptCloud === 'function') {
        DictionaryState.inspectorCloud = window.mountMiniConceptCloud(stageEl, listEl, conceptId);
    }
}

function bindDictionaryListeners() {
    const searchInput = document.getElementById('dict-search-input');
    const langSelect = document.getElementById('dict-lang-filter');
    const linkSelect = document.getElementById('dict-link-filter');
    const listContainer = document.getElementById('dictionary-list');

    if (searchInput) {
        const onSearch = window.Utils.debounce((val) => {
            DictionaryState.searchQuery = val;
            applyDictionaryFilters();
        }, 120);

        searchInput.addEventListener('input', (e) => onSearch(e.target.value));
    }

    if (langSelect) {
        langSelect.onchange = (e) => {
            DictionaryState.selectedLang = e.target.value;
            applyDictionaryFilters();
        };
    }

    if (linkSelect) {
        linkSelect.onchange = (e) => {
            DictionaryState.selectedLinkFilter = e.target.value;
            applyDictionaryFilters();
        };
    }

    if (listContainer) {
        listContainer.addEventListener('click', (e) => {
            const card = e.target.closest('.dict-item');
            if (!card || !card.dataset.cid) return;

            if (isMobileViewportActive()) {
                window.switchScreen('cards', { conceptId: card.dataset.cid });
            } else {
                inspectConceptOnDesktop(card.dataset.cid);
            }
        });
    }
}

window.initDictionary = initDictionary;
