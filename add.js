/**
 * ADD.JS — Умный модуль быстрого ввода и автоматического связывания слов в концепты.
 * Без полной перерисовки DOM при переключении полей, с защитой от XSS,
 * живым поиском концептов-кандидатов и двухпанельным режимом ПК-студии.
 */

const GRAMMAR_CATEGORIES = [
    { id: 1, name: 'существительное' },
    { id: 2, name: 'глагол' },
    { id: 3, name: 'прилагательное' },
    { id: 4, name: 'числительное' },
    { id: 5, name: 'местоимение' },
    { id: 6, name: 'имя собственное' },
    { id: 7, name: 'наречие' },
    { id: 8, name: 'другое' }
];

let addScreenState = {
    selectedConceptId: null,     // Выбранный или авто-найденный Concept_ID
    forceNewConcept: false,      // Флаг «Создать отдельный омоним»
    lockedConceptId: null,       // Если пришли по кнопке «+ Язык» из конкретного облака
    disambiguation: '',
    langId: '',
    folder: 'Общая',
    sessionAdded: [],            // История добавленных за сессию слов (для панели ПК)
    activeToggles: {
        grammar: false,
        transcription: false,
        association: false,
        comment: false,
        variations: false,
        source: false,
        image_url: false,
        examples: false
    }
};

function initAddScreen(container, params = {}) {
    const esc = window.Utils.escapeHTML;
    const languages = window.APP_STATE?.languages || [];
    const words = window.APP_STATE?.words || [];
    const idx = window.APP_STATE?.indexes;

    // Настройка предвыбранного концепта (если нажали «+ Язык» в карточке облака)
    addScreenState.lockedConceptId = params.conceptId || null;
    addScreenState.selectedConceptId = params.conceptId || null;
    addScreenState.forceNewConcept = false;

    if (params.folder) {
        addScreenState.folder = params.folder;
    } else if (window.dashboardState?.selectedFolderName) {
        addScreenState.folder = window.dashboardState.selectedFolderName;
    }

    // Выбираем язык: переданный в params -> отсутствующий в концепте -> выбранный на дашборде -> первый в списке
    if (params.langId) {
        addScreenState.langId = params.langId;
    } else if (addScreenState.lockedConceptId && idx) {
        const existingLangs = new Set((idx.wordsByConcept.get(addScreenState.lockedConceptId) || []).map(w => w.lang_id));
        const missingLang = languages.find(l => !existingLangs.has(l.id));
        addScreenState.langId = missingLang ? missingLang.id : (languages[0]?.id || '');
    } else if (window.dashboardState?.selectedLangId) {
        addScreenState.langId = window.dashboardState.selectedLangId;
    } else if (!addScreenState.langId && languages.length > 0) {
        addScreenState.langId = languages[0].id;
    }

    const lockedConcept = addScreenState.lockedConceptId && idx
        ? idx.conceptMap.get(addScreenState.lockedConceptId)
        : null;

    const uniqueFolders = [...new Set(['Общая', addScreenState.folder, ...words.map(w => w.folder || 'Общая')])];

    container.innerHTML = `
        <div class="studio-split-layout">
            <!-- ЛЕВАЯ ПАНЕЛЬ: ФОРМА ВВОДА -->
            <div class="studio-panel">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <span style="font-size:0.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase;">
                        ${lockedConcept ? `🔗 Пополнение концепта «${esc(lockedConcept.anchor_gloss)}»` : '⚡ Карточка слова и авто-связь'}
                    </span>
                    <button type="button" id="reset-add-form-btn" class="back-link-btn" style="font-size:0.78rem;">✕ Очистить</button>
                </div>

                ${languages.length === 0 ? `
                    <div class="concept-linker-box" style="background:#fffbeb; border-color:#fde68a;">
                        <div style="font-size:0.85rem; color:#92400e;">
                            Сначала добавьте хотя бы один язык на Главной панели, чтобы сохранять слова.
                        </div>
                    </div>
                ` : ''}

                <form id="fast-add-word-form" autocomplete="off">
                    <!-- Основные поля: Слово + Язык -->
                    <div class="input-group-row">
                        <input type="text" id="input-word" class="minimal-input" placeholder="Слово или глиф..." required>
                        <select id="form-lang-select" class="minimal-select" title="Язык слова">
                            ${languages.map(l => `<option value="${esc(l.id)}" ${l.id === addScreenState.langId ? 'selected' : ''}>${esc(l.name)} (${esc(l.code)})</option>`).join('')}
                        </select>
                    </div>

                    <!-- Опорный перевод (главный ключ для связывания концептов!) -->
                    <div class="input-group-row">
                        <input type="text" id="input-translation" class="minimal-input sub-input"
                               placeholder="Базовый перевод / смысл (напр.: вода)..."
                               value="${lockedConcept ? esc(lockedConcept.anchor_gloss) : ''}">
                    </div>

                    <!-- ЖИВОЙ БЛОК АВТО-СВЯЗЫВАНИЯ КОНЦЕПТОВ -->
                    <div id="live-concept-linker" class="concept-linker-box hidden"></div>

                    <!-- ОПЦИОНАЛЬНЫЕ ПОЛЯ (СКРЫВАЮТСЯ КЛАССОМ .hidden БЕЗ ПЕРЕРИСОВКИ DOM!) -->
                    <div id="opt-block-grammar" class="${addScreenState.activeToggles.grammar ? '' : 'hidden'}" style="display:flex; gap:8px; margin-bottom:10px;">
                        <select id="form-pos-select" class="minimal-select" style="flex:1;">
                            <option value="">Часть речи...</option>
                            ${GRAMMAR_CATEGORIES.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
                        </select>
                        <select id="form-folder-select" class="minimal-select" style="flex:1;">
                            ${uniqueFolders.map(f => `<option value="${esc(f)}" ${f === addScreenState.folder ? 'selected' : ''}>📁 ${esc(f)}</option>`).join('')}
                            <option value="__NEW__">＋ Новая папка...</option>
                        </select>
                    </div>

                    <div id="opt-block-transcription" class="input-group-row ${addScreenState.activeToggles.transcription ? '' : 'hidden'}">
                        <input type="text" id="input-transcription" class="minimal-input sub-input" placeholder="[Транскрипция / IPA / пиньинь]">
                    </div>

                    <div id="opt-block-association" class="input-group-row ${addScreenState.activeToggles.association ? '' : 'hidden'}">
                        <input type="text" id="input-association" class="minimal-input sub-input" placeholder="💡 Мнемоническая ассоциация...">
                    </div>

                    <div id="opt-block-variations" class="input-group-row ${addScreenState.activeToggles.variations ? '' : 'hidden'}">
                        <input type="text" id="input-variations" class="minimal-input sub-input" placeholder="🎲 Синонимы / варианты написания...">
                    </div>

                    <div id="opt-block-comment" class="input-group-row ${addScreenState.activeToggles.comment ? '' : 'hidden'}">
                        <textarea id="textarea-comment" class="minimal-input sub-input" placeholder="💬 Лингвистический комментарий или этимология..." style="height:58px; resize:vertical;"></textarea>
                    </div>

                    <div id="opt-block-source" class="input-group-row ${addScreenState.activeToggles.source ? '' : 'hidden'}">
                        <input type="text" id="input-source" class="minimal-input sub-input" placeholder="📖 Источник (памятник, книга, табличка)...">
                    </div>

                    <div id="opt-block-image_url" class="input-group-row ${addScreenState.activeToggles.image_url ? '' : 'hidden'}">
                        <input type="url" id="input-image-url" class="minimal-input sub-input" placeholder="🖼️ URL изображения образа...">
                    </div>

                    <!-- Контекстные примеры -->
                    <div id="opt-block-examples" class="${addScreenState.activeToggles.examples ? '' : 'hidden'}" style="margin-top:10px;">
                        <div id="examples-rows-list"></div>
                        <button type="button" id="add-example-row-btn" class="back-link-btn" style="font-size:0.82rem;">＋ Добавить контекстный пример</button>
                    </div>

                    <!-- ПАНЕЛЬ ТУГГЛОВ -->
                    <div class="optional-fields-toggles">
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.grammar ? 'active' : ''}" data-target="grammar">Категория / Папка</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.transcription ? 'active' : ''}" data-target="transcription">Транскрипция</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.association ? 'active' : ''}" data-target="association">Ассоциация</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.variations ? 'active' : ''}" data-target="variations">Синонимы</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.comment ? 'active' : ''}" data-target="comment">Комментарий</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.source ? 'active' : ''}" data-target="source">Источник</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.image_url ? 'active' : ''}" data-target="image_url">Картинка</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.examples ? 'active' : ''}" data-target="examples">Примеры</button>
                    </div>

                    <div class="primary-submit-bar">
                        <button type="submit" id="submit-word-btn" class="btn-primary" style="flex:1;">
                            <span>＋ Сохранить в базу</span>
                            <kbd class="hotkey-hint desktop-only-inline" style="background:rgba(255,255,255,0.2); color:#fff;">Ctrl+Enter</kbd>
                        </button>
                    </div>
                </form>
            </div>

            <!-- ПРАВАЯ ПАНЕЛЬ (ПК-СТУДИЯ): ПРЕВЬЮ КОНЦЕПТА И БЫСТРЫЕ СЛОТЫ ЯЗЫКОВ + ИСТОРИЯ СЕССИИ -->
            <div class="studio-panel studio-sticky-panel desktop-only-panel" id="desktop-add-inspector">
                <div id="add-concept-preview-zone"></div>
                <hr style="border:none; border-top:1px solid var(--border-color); margin:16px 0;">
                <div>
                    <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">
                        Добавлено за сессию (${addScreenState.sessionAdded.length})
                    </div>
                    <div id="session-history-list" style="display:flex; flex-direction:column; gap:6px; max-height:260px; overflow-y:auto;"></div>
                </div>
            </div>
        </div>
    `;

    bindAddFormEvents(container);
    runLiveConceptMatcher();
    renderSessionHistory();

    const wordInp = document.getElementById('input-word');
    if (wordInp) wordInp.focus();
}

function bindAddFormEvents(container) {
    const form = document.getElementById('fast-add-word-form');
    const wordInp = document.getElementById('input-word');
    const transInp = document.getElementById('input-translation');
    const langSel = document.getElementById('form-lang-select');
    const folderSel = document.getElementById('form-folder-select');

    // Живой поиск связей при наборе слова или перевода (с задержкой 120 мс)
    const debouncedMatch = window.Utils.debounce(() => {
        if (!addScreenState.lockedConceptId) {
            addScreenState.selectedConceptId = null;
        }
        runLiveConceptMatcher();
    }, 120);

    wordInp.addEventListener('input', debouncedMatch);
    transInp.addEventListener('input', debouncedMatch);

    langSel.addEventListener('change', () => {
        addScreenState.langId = langSel.value;
        updateDesktopConceptInspector();
    });

    // Создание новой папки через аккуратную модалку вместо prompt()
    if (folderSel) {
        folderSel.addEventListener('change', async () => {
            if (folderSel.value === '__NEW__') {
                const res = await window.UI.promptForm({
                    title: 'Новая тематическая папка',
                    fields: [{ name: 'folder', label: 'Название папки', placeholder: 'Например: Природа, Глаголы движения...', required: true }],
                    submitLabel: 'Создать папку'
                });
                if (res && res.folder) {
                    addScreenState.folder = res.folder;
                    const opt = new Option(`📁 ${res.folder}`, res.folder, true, true);
                    folderSel.add(opt, folderSel.options[folderSel.options.length - 1]);
                } else {
                    folderSel.value = addScreenState.folder;
                }
            } else {
                addScreenState.folder = folderSel.value;
            }
        });
    }

    // Переключение видимости доп. полей БЕЗ перерисовки формы (сохраняет фокус и текст!)
    container.querySelectorAll('.toggle-field-btn').forEach(btn => {
        btn.onclick = () => {
            const key = btn.dataset.target;
            addScreenState.activeToggles[key] = !addScreenState.activeToggles[key];
            btn.classList.toggle('active', addScreenState.activeToggles[key]);
            const block = document.getElementById(`opt-block-${key}`);
            if (block) block.classList.toggle('hidden', !addScreenState.activeToggles[key]);

            if (key === 'examples' && addScreenState.activeToggles.examples) {
                const list = document.getElementById('examples-rows-list');
                if (list && list.children.length === 0) appendExampleRow();
            }
        };
    });

    const addExBtn = document.getElementById('add-example-row-btn');
    if (addExBtn) addExBtn.onclick = () => appendExampleRow();

    const resetBtn = document.getElementById('reset-add-form-btn');
    if (resetBtn) {
        resetBtn.onclick = () => {
            addScreenState.lockedConceptId = null;
            addScreenState.selectedConceptId = null;
            addScreenState.forceNewConcept = false;
            addScreenState.disambiguation = '';
            form.reset();
            langSel.value = addScreenState.langId;
            document.getElementById('examples-rows-list').innerHTML = '';
            runLiveConceptMatcher();
            wordInp.focus();
        };
    }

    // Горячая клавиша Ctrl+Enter / Cmd+Enter для скоростного ввода на ПК
    form.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            form.requestSubmit();
        }
    });

    form.onsubmit = async (e) => {
        e.preventDefault();
        await submitWordForm(container);
    };
}

function appendExampleRow() {
    const list = document.getElementById('examples-rows-list');
    if (!list || list.children.length >= 10) return;

    const row = document.createElement('div');
    row.className = 'example-form-row';
    row.innerHTML = `
        <div class="example-row-header">
            <strong>Пример контекста</strong>
            <button type="button" class="back-link-btn remove-ex-btn" style="color:var(--danger-color); font-size:0.8rem;">✕ Удалить</button>
        </div>
        <input type="text" class="minimal-input sub-input ex-text" placeholder="Предложение на изучаемом языке..." style="width:100%; border-bottom:1px solid var(--border-color); margin-bottom:6px;">
        <input type="text" class="minimal-input sub-input ex-trans" placeholder="Перевод предложения..." style="width:100%; font-size:0.86rem; border-bottom:1px solid var(--border-color); margin-bottom:6px;">
        <input type="text" class="minimal-input sub-input ex-transc" placeholder="[Транскрипция] (опционально)" style="width:100%; font-size:0.82rem;">
    `;
    row.querySelector('.remove-ex-btn').onclick = () => row.remove();
    list.appendChild(row);
}

/**
 * Живой поиск совпадений концептов и отрисовка интерактивных чипов связывания
 */
function runLiveConceptMatcher() {
    const esc = window.Utils.escapeHTML;
    const linkerBox = document.getElementById('live-concept-linker');
    const wordVal = document.getElementById('input-word')?.value.trim() || '';
    const transVal = document.getElementById('input-translation')?.value.trim() || '';
    const idx = window.APP_STATE?.indexes;

    if (!linkerBox || !idx) return;

    // Если мы находимся в режиме жестко закрепленного концепта («+ Язык» из карточки)
    if (addScreenState.lockedConceptId) {
        const c = idx.conceptMap.get(addScreenState.lockedConceptId);
        const cWords = idx.wordsByConcept.get(addScreenState.lockedConceptId) || [];
        if (c) {
            linkerBox.classList.remove('hidden');
            linkerBox.innerHTML = `
                <div class="linker-header">
                    <span>🔗 Жесткая привязка к концепту «${esc(c.anchor_gloss)}»</span>
                    <button type="button" id="unlock-concept-btn" class="back-link-btn" style="font-size:0.74rem;">Отвязать</button>
                </div>
                <div class="candidate-pills">
                    ${cWords.map(w => `<span class="mini-word-pill"><b>${esc(w.lang_id)}</b> ${esc(w.word)}</span>`).join('') || '<span style="font-size:0.75rem; color:var(--text-muted);">Пока нет слов</span>'}
                </div>
            `;
            linkerBox.querySelector('#unlock-concept-btn').onclick = () => {
                addScreenState.lockedConceptId = null;
                addScreenState.selectedConceptId = null;
                runLiveConceptMatcher();
            };
            updateDesktopConceptInspector();
            return;
        }
    }

    if (!wordVal && !transVal) {
        linkerBox.classList.add('hidden');
        updateDesktopConceptInspector();
        return;
    }

    const matches = window.DataStore.findConceptMatches(wordVal, transVal, 4);

    if (matches.length === 0) {
        linkerBox.classList.add('hidden');
        addScreenState.selectedConceptId = null;
        updateDesktopConceptInspector();
        return;
    }

    // Автоматически выбираем лучший концепт, если совпадение точное (score >= 85) и пользователь не нажал «Отдельный смысл»
    if (!addScreenState.forceNewConcept && !addScreenState.selectedConceptId && matches[0].score >= 85) {
        addScreenState.selectedConceptId = matches[0].concept.id;
    }

    linkerBox.classList.remove('hidden');
    linkerBox.innerHTML = `
        <div class="linker-header">
            <span>🫧 Найдены связанные слова в других языках:</span>
        </div>
        <div class="concept-candidates-list">
            ${matches.map(m => {
                const isSelected = !addScreenState.forceNewConcept && addScreenState.selectedConceptId === m.concept.id;
                const disamb = m.concept.disambiguation ? ` (${esc(m.concept.disambiguation)})` : '';
                return `
                    <button type="button" class="concept-candidate-btn ${isSelected ? 'selected' : ''}" data-cid="${esc(m.concept.id)}">
                        <div>
                            <div><strong>${isSelected ? '✅ Привязано:' : '🔗 Концепт:'} «${esc(m.concept.anchor_gloss)}${disamb}»</strong>
                                <span style="font-size:0.72rem; color:var(--text-muted);"> • ${esc(m.reason)}</span>
                            </div>
                            <div class="candidate-pills">
                                ${m.words.slice(0, 6).map(w => `<span class="mini-word-pill"><b>${esc(w.lang_id)}</b> ${esc(w.word)}</span>`).join('')}
                            </div>
                        </div>
                        <span style="font-size:0.75rem; font-weight:700; color:var(--primary-color);">${m.words.length} яз.</span>
                    </button>
                `;
            }).join('')}

            <button type="button" id="force-new-homonym-btn" class="concept-candidate-btn ${addScreenState.forceNewConcept ? 'selected' : ''}">
                <div>
                    <strong>✨ Создать отдельный концепт (омоним / новый смысл)</strong>
                    ${addScreenState.forceNewConcept ? `
                        <div style="margin-top:6px;">
                            <input type="text" id="homonym-disamb-input" placeholder="Уточнение смысла (напр.: замок-крепость)..."
                                   value="${esc(addScreenState.disambiguation)}"
                                   style="width:100%; padding:5px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.8rem;">
                        </div>
                    ` : ''}
                </div>
            </button>
        </div>
    `;

    linkerBox.querySelectorAll('.concept-candidate-btn[data-cid]').forEach(btn => {
        btn.onclick = () => {
            addScreenState.forceNewConcept = false;
            addScreenState.selectedConceptId = btn.dataset.cid;
            runLiveConceptMatcher();
        };
    });

    const forceNewBtn = linkerBox.querySelector('#force-new-homonym-btn');
    if (forceNewBtn) {
        forceNewBtn.onclick = (e) => {
            if (e.target.id === 'homonym-disamb-input') return;
            addScreenState.forceNewConcept = true;
            addScreenState.selectedConceptId = null;
            runLiveConceptMatcher();
            setTimeout(() => document.getElementById('homonym-disamb-input')?.focus(), 30);
        };
    }

    const disambInp = linkerBox.querySelector('#homonym-disamb-input');
    if (disambInp) {
        disambInp.oninput = (e) => {
            addScreenState.disambiguation = e.target.value;
        };
    }

    updateDesktopConceptInspector();
}

/**
 * Обновление правой панели ПК-студии: показывает текущее облако концепта и свободные языковые слоты
 */
function updateDesktopConceptInspector() {
    const zone = document.getElementById('add-concept-preview-zone');
    if (!zone) return;

    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE?.indexes;
    const languages = window.APP_STATE?.languages || [];
    const activeCid = !addScreenState.forceNewConcept
        ? (addScreenState.lockedConceptId || addScreenState.selectedConceptId)
        : null;

    if (!activeCid || !idx || !idx.conceptMap.has(activeCid)) {
        zone.innerHTML = `
            <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">
                Превью связки концепта
            </div>
            <p style="font-size:0.85rem; color:var(--text-muted);">
                Введите слово и базовый перевод — если этот смысл уже есть хотя бы на одном языке, здесь появится матрица концепта и недостающие языки.
            </p>
        `;
        return;
    }

    const concept = idx.conceptMap.get(activeCid);
    const linkedWords = idx.wordsByConcept.get(activeCid) || [];
    const usedLangs = new Set(linkedWords.map(w => w.lang_id));
    const missingLangs = languages.filter(l => !usedLangs.has(l.id));

    zone.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:0.78rem; font-weight:700; color:var(--primary-color); text-transform:uppercase;">
                🫧 Облако «${esc(concept.anchor_gloss)}»
            </span>
            <button type="button" class="back-link-btn" id="open-preview-in-cards-btn" style="font-size:0.76rem;">Открыть облако →</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:12px;">
            ${linkedWords.map(w => `
                <div style="display:flex; justify-content:space-between; font-size:0.84rem; padding:6px 9px; background:var(--surface-subtle); border-radius:6px; border:1px solid var(--border-color);">
                    <span><b>${esc(w.lang_id)}</b> • ${esc(w.word)} ${w.transcription ? `<small style="color:var(--text-muted);">[${esc(w.transcription)}]</small>` : ''}</span>
                    <span style="color:var(--text-muted);">${esc(w.translation)}</span>
                </div>
            `).join('')}
        </div>

        ${missingLangs.length > 0 ? `
            <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:6px;">Свободные языки (нажмите для быстрого ввода):</div>
            <div style="display:flex; flex-wrap:wrap; gap:5px;">
                ${missingLangs.map(l => `
                    <button type="button" class="toggle-field-btn quick-slot-lang-btn ${l.id === addScreenState.langId ? 'active' : ''}" data-lid="${esc(l.id)}">
                        ＋ ${esc(l.code)}
                    </button>
                `).join('')}
            </div>
        ` : '<div style="font-size:0.78rem; color:var(--success-color); font-weight:600;">✅ Заполнены все языки вашей базы!</div>'}
    `;

    zone.querySelector('#open-preview-in-cards-btn').onclick = () => {
        window.switchScreen('cards', { conceptId: activeCid });
    };

    zone.querySelectorAll('.quick-slot-lang-btn').forEach(btn => {
        btn.onclick = () => {
            const lid = btn.dataset.lid;
            addScreenState.langId = lid;
            const sel = document.getElementById('form-lang-select');
            if (sel) sel.value = lid;
            updateDesktopConceptInspector();
            document.getElementById('input-word')?.focus();
        };
    });
}

function renderSessionHistory() {
    const box = document.getElementById('session-history-list');
    if (!box) return;
    const esc = window.Utils.escapeHTML;

    if (addScreenState.sessionAdded.length === 0) {
        box.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted);">Пока пусто. Нажмите Ctrl+Enter после ввода слова для конвейерного добавления.</div>`;
        return;
    }

    box.innerHTML = addScreenState.sessionAdded.map(item => `
        <div class="dict-item" data-cid="${esc(item.concept_id)}" style="padding:7px 10px;">
            <div style="display:flex; justify-content:space-between; font-size:0.83rem;">
                <span><strong>${esc(item.word)}</strong> <small style="color:var(--text-muted);">→ ${esc(item.translation || item.gloss)}</small></span>
                <span class="dict-lang-tag">${esc(item.lang_id)}</span>
            </div>
        </div>
    `).join('');

    box.querySelectorAll('.dict-item').forEach(el => {
        el.onclick = () => window.switchScreen('cards', { conceptId: el.dataset.cid });
    });
}

async function submitWordForm(container) {
    const submitBtn = document.getElementById('submit-word-btn');
    const wordVal = document.getElementById('input-word')?.value.trim();
    const transVal = document.getElementById('input-translation')?.value.trim();
    const langVal = document.getElementById('form-lang-select')?.value;

    if (!wordVal) {
        window.UI.toast('Введите слово!', 'error');
        return;
    }
    if (!langVal) {
        window.UI.toast('Сначала создайте язык на Главной панели!', 'error');
        return;
    }

    const examples = [];
    if (addScreenState.activeToggles.examples) {
        document.querySelectorAll('#examples-rows-list .example-form-row').forEach(row => {
            const exText = row.querySelector('.ex-text')?.value.trim();
            if (exText) {
                examples.push({
                    example_text: exText,
                    example_translation: row.querySelector('.ex-trans')?.value.trim() || null,
                    example_transcription: row.querySelector('.ex-transc')?.value.trim() || null
                });
            }
        });
    }

    const targetConceptId = addScreenState.forceNewConcept
        ? null
        : (addScreenState.lockedConceptId || addScreenState.selectedConceptId || null);

    const payload = {
        concept_id: targetConceptId,
        force_new_concept: addScreenState.forceNewConcept,
        anchor_gloss: transVal || wordVal,
        disambiguation: addScreenState.forceNewConcept ? addScreenState.disambiguation : null,
        lang_id: langVal,
        word: wordVal,
        translation: transVal || null,
        folder: addScreenState.activeToggles.grammar
            ? (document.getElementById('form-folder-select')?.value || addScreenState.folder)
            : addScreenState.folder,
        part_of_speech: addScreenState.activeToggles.grammar
            ? (document.getElementById('form-pos-select')?.value || null)
            : null,
        transcription: addScreenState.activeToggles.transcription
            ? document.getElementById('input-transcription')?.value.trim()
            : null,
        association: addScreenState.activeToggles.association
            ? document.getElementById('input-association')?.value.trim()
            : null,
        variations: addScreenState.activeToggles.variations
            ? document.getElementById('input-variations')?.value.trim()
            : null,
        comment: addScreenState.activeToggles.comment
            ? document.getElementById('textarea-comment')?.value.trim()
            : null,
        source: addScreenState.activeToggles.source
            ? document.getElementById('input-source')?.value.trim()
            : null,
        image_url: addScreenState.activeToggles.image_url
            ? document.getElementById('input-image-url')?.value.trim()
            : null,
        examples
    };

    submitBtn.disabled = true;

    try {
        const res = await window.DataStore.saveWordBundle(payload);
        const linkedCount = (window.APP_STATE.indexes.wordsByConcept.get(res.concept.id) || []).length;

        window.UI.toast(
            linkedCount > 1
                ? `Связано в облако «${res.concept.anchor_gloss}» (${linkedCount} яз.)!`
                : `Сохранено: «${res.word.word}»`,
            'success'
        );

        addScreenState.sessionAdded.unshift({
            concept_id: res.concept.id,
            word: res.word.word,
            translation: res.word.translation,
            gloss: res.concept.anchor_gloss,
            lang_id: res.word.lang_id
        });

        // Очищаем текстовые поля для мгновенного ввода следующего слова
        document.getElementById('input-word').value = '';
        if (!addScreenState.lockedConceptId) {
            document.getElementById('input-translation').value = '';
            addScreenState.selectedConceptId = null;
        }
        ['input-transcription', 'input-association', 'input-variations', 'textarea-comment', 'input-image-url'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        document.getElementById('examples-rows-list').innerHTML = '';
        addScreenState.forceNewConcept = false;
        addScreenState.disambiguation = '';

        // Если концепт закреплен («+ Язык»), автоматически переключаем селект на следующий незаполненный язык!
        if (addScreenState.lockedConceptId) {
            const used = new Set((window.APP_STATE.indexes.wordsByConcept.get(addScreenState.lockedConceptId) || []).map(w => w.lang_id));
            const nextLang = (window.APP_STATE.languages || []).find(l => !used.has(l.id));
            if (nextLang) {
                addScreenState.langId = nextLang.id;
                document.getElementById('form-lang-select').value = nextLang.id;
            }
        }

        const counterEl = document.querySelector('#desktop-add-inspector > div:last-child > div:first-child');
        if (counterEl) counterEl.textContent = `Добавлено за сессию (${addScreenState.sessionAdded.length})`;

        renderSessionHistory();
        runLiveConceptMatcher();
        document.getElementById('input-word').focus();
    } catch (err) {
        console.error('[add.js] Ошибка сохранения:', err);
        window.UI.toast(`Ошибка сохранения: ${err.message || 'проверьте БД'}`, 'error');
    } finally {
        submitBtn.disabled = false;
    }
}

window.initAddScreen = initAddScreen;
