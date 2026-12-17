/**
 * DICTIONARY.JS — Словарь элементарных слов.
 * - Оригинальные слова в 1.5 раза крупнее, переводы всегда серым цветом
 * - Карандашик ✎ на каждой карточке открывает режим редактирования с автосохранением при закрытии
 * - Кнопка ⌨️ в строке поиска позволяет набирать глифы/клинопись/иероглифы через SmartKeyboard
 */

const DictionaryState = {
    selectedLang: 'all',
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
            <div>
                <div class="dictionary-controls">
                    <div class="search-wrapper" style="display:flex; gap:6px; align-items:center;">
                        <input type="text" id="dict-search-input"
                               placeholder="Поиск слова..."
                               title="Быстрый поиск по всем языкам (Ctrl+K)"
                               value="${esc(DictionaryState.searchQuery)}">
                        <button type="button" id="dict-ime-btn" class="ime-trigger-btn" style="height:38px;" title="Ввод фонетической клавиатурой">⌨️</button>
                    </div>
                    <select id="dict-lang-filter" class="minimal-select" style="max-width:165px;">
                        <option value="all" ${DictionaryState.selectedLang === 'all' ? 'selected' : ''}>Все языки</option>
                        ${languages.map(l => `<option value="${esc(l.id)}" ${DictionaryState.selectedLang === l.id ? 'selected' : ''}>${esc(l.name)} (${esc(l.code)})</option>`).join('')}
                    </select>
                </div>

                <div id="dictionary-list" class="dictionary-list"></div>
                <div id="dict-scroll-sentinel" style="height: 24px;"></div>
            </div>

            <div class="studio-panel studio-sticky-panel desktop-only-panel" id="dict-desktop-inspector">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <strong id="inspector-concept-title" style="font-size:0.95rem;">Облако концепта</strong>
                    <button type="button" id="inspector-open-full-btn" class="back-link-btn hidden" style="font-size:0.78rem;">Открыть →</button>
                </div>
                <div id="inspector-cloud-stage" class="cloud-wrapper" style="height:270px; margin-bottom:12px;"></div>
                <div id="inspector-translations-list" style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;"></div>
            </div>
        </div>
    `;

    setupScrollObserver();
    applyDictionaryFilters();
    bindDictionaryListeners();

    if (params.focusSearch) document.getElementById('dict-search-input')?.focus();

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

function applyDictionaryFilters() {
    const idx = window.APP_STATE?.indexes;
    const words = idx?.elementaryWordsList || (window.APP_STATE?.words || []).filter(w => (w.entry_type || 'word') === 'word');
    const query = DictionaryState.searchQuery.trim().toLowerCase();
    const langFilter = DictionaryState.selectedLang;

    DictionaryState.filteredResults = words.filter(item => {
        if (langFilter !== 'all' && item.lang_id !== langFilter) return false;
        if (query) {
            return (item._searchBlob && item._searchBlob.includes(query)) ||
                   (item._crossBlob && item._crossBlob.includes(query));
        }
        return true;
    });

    const listEl = document.getElementById('dictionary-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    DictionaryState.renderedCount = 0;

    if (DictionaryState.filteredResults.length === 0) {
        listEl.innerHTML = `<div class="empty-notify">Ничего не найдено.</div>`;
        return;
    }

    renderNextDictionaryBatch();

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
    const fmt = (s) => window.Utils.formatScriptHTML(s);
    const idx = window.APP_STATE?.indexes;
    const startOffset = DictionaryState.renderedCount;
    const slice = DictionaryState.filteredResults.slice(startOffset, startOffset + DictionaryState.batchSize);

    const fragment = document.createDocumentFragment();

    slice.forEach((item, localIdx) => {
        const absIdx = startOffset + localIdx;
        const siblings = idx ? (idx.wordsByConcept.get(item.concept_id) || []).filter(w => w !== item) : [];
        const langObj = idx?.langMap.get(item.lang_id);
        const fontStyle = langObj?.font ? `style="font-family: ${esc(langObj.font)}, inherit;"` : '';

        const card = document.createElement('div');
        card.className = `dict-item ${DictionaryState.selectedConceptId === item.concept_id ? 'selected' : ''}`;
        card.dataset.cid = item.concept_id;
        card.dataset.widx = String(absIdx);
        card.title = 'Клик — облако концепта • Карандаш — редактировать слово';

        card.innerHTML = `
            <div class="dict-item-top">
                <div style="min-width:0;">
                    <span class="dict-word" ${fontStyle}>${fmt(item.word)}</span>
                    ${item.transcription ? `<span class="dict-trans">[${esc(item.transcription)}]</span>` : ''}
                </div>
                <div class="dict-item-actions">
                    <span class="dict-lang-tag">${esc(item.lang_id)}</span>
                    <button type="button" class="edit-pencil-btn dict-edit-btn" data-widx="${absIdx}" title="Редактировать слово (автосохранение при закрытии)">✎</button>
                </div>
            </div>

            ${item.translation ? `<div class="dict-translation-grey">${esc(item.translation)}</div>` : ''}

            ${siblings.length > 0 ? `
                <div class="candidate-pills" style="margin-top:6px;">
                    ${siblings.slice(0, 5).map(s => `<span class="mini-word-pill"><b>${esc(s.lang_id)}</b> ${fmt(s.word)}</span>`).join('')}
                    ${siblings.length > 5 ? `<span class="mini-word-pill">+${siblings.length - 5}</span>` : ''}
                </div>
            ` : ''}
        `;

        fragment.appendChild(card);
    });

    listEl.appendChild(fragment);
    DictionaryState.renderedCount += slice.length;
    window.Utils.hydrateQuadrats(listEl);
}

function setupScrollObserver() {
    if (DictionaryState.observer) DictionaryState.observer.disconnect();
    const sentinel = document.getElementById('dict-scroll-sentinel');
    const scrollRoot = document.getElementById('main-scroll-area');
    if (!sentinel) return;

    DictionaryState.observer = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting) renderNextDictionaryBatch();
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
    if (titleEl) titleEl.textContent = concept.anchor_gloss;
    if (fullBtn) {
        fullBtn.classList.remove('hidden');
        fullBtn.onclick = () => window.switchScreen('cards', { conceptId });
    }

    if (typeof window.mountMiniConceptCloud === 'function') {
        DictionaryState.inspectorCloud = window.mountMiniConceptCloud(stageEl, listEl, conceptId, () => {
            applyDictionaryFilters();
        });
    }
}

function bindDictionaryListeners() {
    const searchInput = document.getElementById('dict-search-input');
    const langSelect = document.getElementById('dict-lang-filter');
    const listContainer = document.getElementById('dictionary-list');
    const imeBtn = document.getElementById('dict-ime-btn');

    if (searchInput) {
        const onSearch = window.Utils.debounce((val) => {
            DictionaryState.searchQuery = val;
            applyDictionaryFilters();
        }, 120);
        searchInput.addEventListener('input', (e) => onSearch(e.target.value));
    }

    if (imeBtn && window.SmartKeyboard) {
        imeBtn.onclick = () => window.SmartKeyboard.toggle({
            wordInput: searchInput,
            langId: DictionaryState.selectedLang !== 'all' ? DictionaryState.selectedLang : null
        });
    }

    if (langSelect) {
        langSelect.onchange = (e) => {
            DictionaryState.selectedLang = e.target.value;
            if (window.SmartKeyboard && window.SmartKeyboard.isOpen() && e.target.value !== 'all') {
                window.SmartKeyboard.setLanguage(e.target.value);
            }
            applyDictionaryFilters();
        };
    }

    if (listContainer) {
        listContainer.addEventListener('click', (e) => {
            const editBtn = e.target.closest('.dict-edit-btn');
            if (editBtn) {
                e.stopPropagation();
                const targetWord = DictionaryState.filteredResults[Number(editBtn.dataset.widx)];
                if (targetWord) {
                    window.UI.openUnitEditor({
                        kind: 'word',
                        item: targetWord,
                        onSaved: () => applyDictionaryFilters()
                    });
                }
                return;
            }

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