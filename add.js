/**
 * ADD.JS — Быстрый ввод слов и композиций с интегрированной Умной клавиатурой (SmartKeyboard).
 * - Переключатель «🧱 Слово» (идет в Облака концептов) vs «📜 Композиция / Фраза» (идет в Корпус и примеры)
 * - Возможность прикрепить существующую композицию как пример контекста в 1 клик
 * - Адаптивная верстка без горизонтального переполнения на экранах смартфонов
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
    entryType: 'word', // 'word' | 'composition'
    selectedConceptId: null,
    forceNewConcept: false,
    lockedConceptId: null,
    disambiguation: '',
    langId: '',
    folder: 'Общая',
    sessionAdded: [],
    activeToggles: {
        grammar: false,
        transcription: true,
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

    addScreenState.entryType = params.entryType || 'word';
    addScreenState.lockedConceptId = params.conceptId || null;
    addScreenState.selectedConceptId = params.conceptId || null;
    addScreenState.forceNewConcept = false;

    if (params.folder) addScreenState.folder = params.folder;
    else if (window.dashboardState?.selectedFolderName) addScreenState.folder = window.dashboardState.selectedFolderName;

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
            <div class="studio-panel">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <div class="entry-type-segmented" style="margin-bottom:0; flex:1; margin-right:10px;">
                        <button type="button" class="entry-type-btn ${addScreenState.entryType === 'word' ? 'active' : ''}" data-etype="word" title="Элементарное слово — попадает в Облака концептов и Словарь">🧱 Слово</button>
                        <button type="button" class="entry-type-btn ${addScreenState.entryType === 'composition' ? 'active' : ''}" data-etype="composition" title="Словосочетание, синонимический ряд или предложение — попадает в Корпус и примеры">📜 Композиция</button>
                    </div>
                    <button type="button" id="reset-add-form-btn" class="back-link-btn" style="font-size:0.78rem; flex-shrink:0;" title="Очистить поля">✕</button>
                </div>

                <form id="fast-add-word-form" autocomplete="off">
                    <div class="input-group-row">
                        <input type="text" id="input-word" class="minimal-input" placeholder="${addScreenState.entryType === 'composition' ? 'Словосочетание или фраза...' : 'Слово или глиф...'}" required>
                        <button type="button" id="toggle-ime-btn" class="ime-trigger-btn" title="Умная фонетическая клавиатура">⌨️</button>
                        <select id="form-lang-select" class="minimal-select" title="Язык">
                            ${languages.map(l => `<option value="${esc(l.id)}" ${l.id === addScreenState.langId ? 'selected' : ''}>${esc(l.code)} • ${esc(l.name)}</option>`).join('')}
                        </select>
                    </div>

                    <div id="opt-block-transcription" class="input-group-row ${addScreenState.activeToggles.transcription ? '' : 'hidden'}">
                        <input type="text" id="input-transcription" class="minimal-input sub-input" placeholder="[Транскрипция]">
                    </div>

                    <div class="input-group-row">
                        <input type="text" id="input-translation" class="minimal-input sub-input"
                               placeholder="Перевод..."
                               value="${lockedConcept ? esc(lockedConcept.anchor_gloss) : ''}">
                    </div>

                    <div id="live-concept-linker" class="concept-linker-box hidden"></div>

                    <div id="opt-block-grammar" class="grammar-folder-row ${addScreenState.activeToggles.grammar ? '' : 'hidden'}">
                        <select id="form-pos-select" class="minimal-select">
                            <option value="">Часть речи...</option>
                            ${GRAMMAR_CATEGORIES.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}
                        </select>
                        <select id="form-folder-select" class="minimal-select">
                            ${uniqueFolders.map(f => `<option value="${esc(f)}" ${f === addScreenState.folder ? 'selected' : ''}>📁 ${esc(f)}</option>`).join('')}
                            <option value="__NEW__">＋ Новая папка...</option>
                        </select>
                    </div>

                    <div id="opt-block-association" class="input-group-row ${addScreenState.activeToggles.association ? '' : 'hidden'}">
                        <input type="text" id="input-association" class="minimal-input sub-input" placeholder="💡 Ассоциация...">
                    </div>

                    <div id="opt-block-variations" class="input-group-row ${addScreenState.activeToggles.variations ? '' : 'hidden'}">
                        <input type="text" id="input-variations" class="minimal-input sub-input" placeholder="🎲 Варианты написания...">
                    </div>

                    <div id="opt-block-comment" class="input-group-row ${addScreenState.activeToggles.comment ? '' : 'hidden'}">
                        <textarea id="textarea-comment" class="minimal-input sub-input" placeholder="💬 Комментарий..." style="height:54px; resize:vertical;"></textarea>
                    </div>

                    <div id="opt-block-source" class="input-group-row ${addScreenState.activeToggles.source ? '' : 'hidden'}">
                        <input type="text" id="input-source" class="minimal-input sub-input" placeholder="📖 Источник...">
                    </div>

                    <div id="opt-block-image_url" class="input-group-row ${addScreenState.activeToggles.image_url ? '' : 'hidden'}">
                        <input type="url" id="input-image-url" class="minimal-input sub-input" placeholder="🖼️ URL картинки...">
                    </div>

                    <div id="opt-block-examples" class="${addScreenState.activeToggles.examples ? '' : 'hidden'}" style="margin-top:8px;">
                        <div id="examples-rows-list"></div>
                        <div style="display:flex; gap:12px; flex-wrap:wrap;">
                            <button type="button" id="add-example-row-btn" class="back-link-btn" style="font-size:0.8rem;">＋ Новый пример</button>
                            <button type="button" id="pick-composition-example-btn" class="back-link-btn" style="font-size:0.8rem;" title="Сослаться на существующую композицию/фразу из Корпуса">📜 Из композиций...</button>
                        </div>
                    </div>

                    <div class="optional-fields-toggles">
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.transcription ? 'active' : ''}" data-target="transcription">Транскрипция</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.grammar ? 'active' : ''}" data-target="grammar">Папка</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.association ? 'active' : ''}" data-target="association">Ассоциация</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.variations ? 'active' : ''}" data-target="variations">Варианты</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.comment ? 'active' : ''}" data-target="comment">Комментарий</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.source ? 'active' : ''}" data-target="source">Источник</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.image_url ? 'active' : ''}" data-target="image_url">Картинка</button>
                        <button type="button" class="toggle-field-btn ${addScreenState.activeToggles.examples ? 'active' : ''}" data-target="examples">Примеры</button>
                    </div>

                    <div class="primary-submit-bar">
                        <button type="submit" id="submit-word-btn" class="btn-primary" style="flex:1;" title="Сохранить (Ctrl+Enter)">
                            <span>＋ Сохранить</span>
                        </button>
                    </div>
                </form>
            </div>

            <div class="studio-panel studio-sticky-panel desktop-only-panel" id="desktop-add-inspector">
                <div id="add-concept-preview-zone"></div>
                <hr style="border:none; border-top:1px solid var(--border-color); margin:14px 0;">
                <div>
                    <div id="session-counter-hdr" style="font-size:0.76rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">
                        Сессия (${addScreenState.sessionAdded.length})
                    </div>
                    <div id="session-history-list" style="display:flex; flex-direction:column; gap:6px; max-height:260px; overflow-y:auto;"></div>
                </div>
            </div>
        </div>
    `;

    bindAddFormEvents(container);
    runLiveConceptMatcher();
    renderSessionHistory();
}

function bindAddFormEvents(container) {
    const form = document.getElementById('fast-add-word-form');
    const wordInp = document.getElementById('input-word');
    const transcInp = document.getElementById('input-transcription');
    const transInp = document.getElementById('input-translation');
    const langSel = document.getElementById('form-lang-select');
    const folderSel = document.getElementById('form-folder-select');
    const imeBtn = document.getElementById('toggle-ime-btn');

    // Переключатель «Слово» / «Композиция»
    container.querySelectorAll('.entry-type-btn').forEach(btn => {
        btn.onclick = () => {
            addScreenState.entryType = btn.dataset.etype;
            container.querySelectorAll('.entry-type-btn').forEach(b => b.classList.toggle('active', b === btn));
            wordInp.placeholder = addScreenState.entryType === 'composition' ? 'Словосочетание или фраза...' : 'Слово или глиф...';
            runLiveConceptMatcher();
        };
    });

    // Подключение встроенной Умной клавиатуры
    if (imeBtn && window.SmartKeyboard) {
        imeBtn.onclick = () => {
            if (!addScreenState.activeToggles.transcription) {
                addScreenState.activeToggles.transcription = true;
                document.getElementById('opt-block-transcription')?.classList.remove('hidden');
                container.querySelector('.toggle-field-btn[data-target="transcription"]')?.classList.add('active');
            }
            window.SmartKeyboard.toggle({
                wordInput: wordInp,
                transcInput: transcInp,
                langId: langSel.value
            });
        };
    }

    const debouncedMatch = window.Utils.debounce(() => {
        if (!addScreenState.lockedConceptId) addScreenState.selectedConceptId = null;
        runLiveConceptMatcher();
    }, 120);

    wordInp.addEventListener('input', debouncedMatch);
    transInp.addEventListener('input', debouncedMatch);

    langSel.addEventListener('change', () => {
        addScreenState.langId = langSel.value;
        if (window.SmartKeyboard && window.SmartKeyboard.isOpen()) {
            window.SmartKeyboard.setLanguage(langSel.value);
        }
        updateDesktopConceptInspector();
    });

    if (folderSel) {
        folderSel.addEventListener('change', async () => {
            if (folderSel.value === '__NEW__') {
                const res = await window.UI.promptForm({
                    title: 'Новая папка',
                    fields: [{ name: 'folder', label: 'Название', required: true }],
                    submitLabel: 'Создать'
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

    container.querySelectorAll('.toggle-field-btn').forEach(btn => {
        btn.onclick = () => {
            const key = btn.dataset.target;
            addScreenState.activeToggles[key] = !addScreenState.activeToggles[key];
            btn.classList.toggle('active', addScreenState.activeToggles[key]);
            document.getElementById(`opt-block-${key}`)?.classList.toggle('hidden', !addScreenState.activeToggles[key]);

            if (key === 'examples' && addScreenState.activeToggles.examples) {
                const list = document.getElementById('examples-rows-list');
                if (list && list.children.length === 0) appendExampleRow();
            }
        };
    });

    document.getElementById('add-example-row-btn').onclick = () => appendExampleRow();

    // Выбор готовой композиции/предложения из Корпуса в качестве примера
    document.getElementById('pick-composition-example-btn').onclick = async () => {
        const comps = (window.APP_STATE?.indexes?.compositionsList || []).filter(c => !addScreenState.langId || c.lang_id === addScreenState.langId);
        const units = (window.APP_STATE?.parallel_units || []).filter(u => !addScreenState.langId || u.lang_id === addScreenState.langId);
        const pool = [
            ...comps.map(c => ({ text: c.word, trans: c.translation, transc: c.transcription })),
            ...units.map(u => ({ text: u.text_raw, trans: u.translation, transc: u.transcription }))
        ];

        if (pool.length === 0) {
            window.UI.toast('Для этого языка пока нет сохраненных композиций', 'info');
            return;
        }

        const res = await window.UI.promptForm({
            title: 'Выбрать композицию как пример',
            fields: [{
                name: 'idx',
                label: 'Композиция / Предложение',
                type: 'select',
                value: '0',
                options: pool.map((p, i) => ({ value: String(i), label: `${p.text} — ${p.trans || ''}`.slice(0, 65) }))
            }],
            submitLabel: 'Прикрепить'
        });

        if (res && pool[Number(res.idx)]) {
            const picked = pool[Number(res.idx)];
            appendExampleRow(picked);
        }
    };

    document.getElementById('reset-add-form-btn').onclick = () => {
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

    form.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            form.requestSubmit();
        }
    });

    form.onsubmit = async (e) => {
        e.preventDefault();
        await submitWordForm();
    };
}

function appendExampleRow(prefill = null) {
    const list = document.getElementById('examples-rows-list');
    if (!list || list.children.length >= 10) return;
    const esc = window.Utils.escapeHTML;

    const row = document.createElement('div');
    row.className = 'example-form-row';
    row.innerHTML = `
        <div class="example-row-header">
            <strong>Пример</strong>
            <button type="button" class="back-link-btn remove-ex-btn" style="color:var(--danger-color); font-size:0.78rem;">✕</button>
        </div>
        <div style="display:flex; gap:6px; align-items:center; border-bottom:1px solid var(--border-color); margin-bottom:6px;">
            <input type="text" class="minimal-input sub-input ex-text" value="${esc(prefill?.text || '')}" placeholder="Текст примера...">
            <button type="button" class="ime-trigger-btn ex-ime-btn" style="height:28px; font-size:0.82rem;" title="Клавиатура">⌨️</button>
        </div>
        <input type="text" class="minimal-input sub-input ex-transc" value="${esc(prefill?.transc || '')}" placeholder="[Транскрипция]" style="width:100%; font-size:0.84rem; border-bottom:1px solid var(--border-color); margin-bottom:6px;">
        <input type="text" class="minimal-input sub-input ex-trans" value="${esc(prefill?.trans || '')}" placeholder="Перевод..." style="width:100%; font-size:0.86rem;">
    `;
    row.querySelector('.remove-ex-btn').onclick = () => row.remove();
    const exImeBtn = row.querySelector('.ex-ime-btn');
    if (exImeBtn && window.SmartKeyboard) {
        exImeBtn.onclick = () => window.SmartKeyboard.toggle({
            wordInput: row.querySelector('.ex-text'),
            transcInput: row.querySelector('.ex-transc'),
            langId: document.getElementById('form-lang-select')?.value
        });
    }
    list.appendChild(row);
}

function runLiveConceptMatcher() {
    const esc = window.Utils.escapeHTML;
    const linkerBox = document.getElementById('live-concept-linker');
    const wordVal = document.getElementById('input-word')?.value.trim() || '';
    const transVal = document.getElementById('input-translation')?.value.trim() || '';
    const idx = window.APP_STATE?.indexes;

    if (!linkerBox || !idx) return;

    // Для композиций автосвязывание предлагает лишь опциональную привязку в качестве примера к концепту слова
    const isComp = addScreenState.entryType === 'composition';

    if (addScreenState.lockedConceptId) {
        const c = idx.conceptMap.get(addScreenState.lockedConceptId);
        const cWords = idx.wordsByConcept.get(addScreenState.lockedConceptId) || [];
        if (c) {
            linkerBox.classList.remove('hidden');
            linkerBox.innerHTML = `
                <div class="linker-header">
                    <span>🔗 Концепт «${esc(c.anchor_gloss)}»</span>
                    <button type="button" id="unlock-concept-btn" class="back-link-btn" style="font-size:0.74rem;">Отвязать</button>
                </div>
                <div class="candidate-pills">
                    ${cWords.map(w => `<span class="mini-word-pill"><b>${esc(w.lang_id)}</b> ${esc(w.word)}</span>`).join('')}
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

    if (!isComp && !addScreenState.forceNewConcept && !addScreenState.selectedConceptId && matches[0].score >= 85) {
        addScreenState.selectedConceptId = matches[0].concept.id;
    }

    linkerBox.classList.remove('hidden');
    linkerBox.innerHTML = `
        <div class="linker-header">
            <span>${isComp ? '📜 Прикрепить как пример к слову:' : '🫧 Связь с концептом:'}</span>
        </div>
        <div class="concept-candidates-list">
            ${matches.map(m => {
                const isSelected = !addScreenState.forceNewConcept && addScreenState.selectedConceptId === m.concept.id;
                const disamb = m.concept.disambiguation ? ` (${esc(m.concept.disambiguation)})` : '';
                return `
                    <button type="button" class="concept-candidate-btn ${isSelected ? 'selected' : ''}" data-cid="${esc(m.concept.id)}">
                        <div style="min-width:0;">
                            <div><strong>${isSelected ? '✅ ' : ''}«${esc(m.concept.anchor_gloss)}${disamb}»</strong></div>
                            <div class="candidate-pills">
                                ${m.words.slice(0, 5).map(w => `<span class="mini-word-pill"><b>${esc(w.lang_id)}</b> ${esc(w.word)}</span>`).join('')}
                            </div>
                        </div>
                    </button>
                `;
            }).join('')}

            ${!isComp ? `
                <button type="button" id="force-new-homonym-btn" class="concept-candidate-btn ${addScreenState.forceNewConcept ? 'selected' : ''}">
                    <div style="width:100%;">
                        <strong>✨ Отдельный смысл (омоним)</strong>
                        ${addScreenState.forceNewConcept ? `
                            <div style="margin-top:6px;">
                                <input type="text" id="homonym-disamb-input" placeholder="Уточнение..."
                                       value="${esc(addScreenState.disambiguation)}"
                                       style="width:100%; padding:5px 8px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.8rem;">
                            </div>
                        ` : ''}
                    </div>
                </button>
            ` : ''}
        </div>
    `;

    linkerBox.querySelectorAll('.concept-candidate-btn[data-cid]').forEach(btn => {
        btn.onclick = () => {
            addScreenState.forceNewConcept = false;
            addScreenState.selectedConceptId = addScreenState.selectedConceptId === btn.dataset.cid ? null : btn.dataset.cid;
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
    if (disambInp) disambInp.oninput = (e) => { addScreenState.disambiguation = e.target.value; };

    updateDesktopConceptInspector();
}

function updateDesktopConceptInspector() {
    const zone = document.getElementById('add-concept-preview-zone');
    if (!zone) return;

    const esc = window.Utils.escapeHTML;
    const fmt = (s) => window.Utils.formatScriptHTML(s);
    const idx = window.APP_STATE?.indexes;
    const languages = window.APP_STATE?.languages || [];
    const activeCid = !addScreenState.forceNewConcept
        ? (addScreenState.lockedConceptId || addScreenState.selectedConceptId)
        : null;

    if (!activeCid || !idx || !idx.conceptMap.has(activeCid)) {
        zone.innerHTML = `<div style="font-size:0.8rem; color:var(--text-muted);">Превью концепта появится при совпадении перевода.</div>`;
        return;
    }

    const concept = idx.conceptMap.get(activeCid);
    const linkedWords = idx.wordsByConcept.get(activeCid) || [];
    const usedLangs = new Set(linkedWords.map(w => w.lang_id));
    const missingLangs = languages.filter(l => !usedLangs.has(l.id));

    zone.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span style="font-size:0.82rem; font-weight:800; color:var(--primary-color);">🫧 «${esc(concept.anchor_gloss)}»</span>
            <button type="button" class="back-link-btn" id="open-preview-in-cards-btn" style="font-size:0.76rem;">В облако →</button>
        </div>

        <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:10px;">
            ${linkedWords.map(w => `
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.88rem; padding:6px 9px; background:var(--surface-subtle); border-radius:6px; border:1px solid var(--border-color);">
                    <span><b>${esc(w.lang_id)}</b> • ${fmt(w.word)}</span>
                    <span style="color:var(--text-muted); font-size:0.8rem;">${esc(w.translation)}</span>
                </div>
            `).join('')}
        </div>

        ${missingLangs.length > 0 ? `
            <div style="display:flex; flex-wrap:wrap; gap:5px;">
                ${missingLangs.map(l => `
                    <button type="button" class="toggle-field-btn quick-slot-lang-btn ${l.id === addScreenState.langId ? 'active' : ''}" data-lid="${esc(l.id)}" title="Переключить язык ввода">
                        ＋ ${esc(l.code)}
                    </button>
                `).join('')}
            </div>
        ` : ''}
    `;

    window.Utils.hydrateQuadrats(zone);

    zone.querySelector('#open-preview-in-cards-btn').onclick = () => {
        window.switchScreen('cards', { conceptId: activeCid });
    };

    zone.querySelectorAll('.quick-slot-lang-btn').forEach(btn => {
        btn.onclick = () => {
            addScreenState.langId = btn.dataset.lid;
            const sel = document.getElementById('form-lang-select');
            if (sel) sel.value = btn.dataset.lid;
            if (window.SmartKeyboard && window.SmartKeyboard.isOpen()) window.SmartKeyboard.setLanguage(btn.dataset.lid);
            updateDesktopConceptInspector();
            document.getElementById('input-word')?.focus();
        };
    });
}

function renderSessionHistory() {
    const box = document.getElementById('session-history-list');
    if (!box) return;
    const esc = window.Utils.escapeHTML;
    const fmt = (s) => window.Utils.formatScriptHTML(s);

    if (addScreenState.sessionAdded.length === 0) {
        box.innerHTML = '';
        return;
    }

    box.innerHTML = addScreenState.sessionAdded.map(item => `
        <div class="dict-item" data-cid="${esc(item.concept_id)}" data-etype="${esc(item.entry_type)}" style="padding:7px 10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.88rem;">
                <span><strong>${fmt(item.word)}</strong> <small style="color:var(--text-muted);">→ ${esc(item.translation || item.gloss)}</small></span>
                <span class="dict-lang-tag">${esc(item.lang_id)}</span>
            </div>
        </div>
    `).join('');

    window.Utils.hydrateQuadrats(box);

    box.querySelectorAll('.dict-item').forEach(el => {
        el.onclick = () => {
            if (el.dataset.etype === 'composition') window.switchScreen('reader');
            else window.switchScreen('cards', { conceptId: el.dataset.cid });
        };
    });
}

async function submitWordForm() {
    const submitBtn = document.getElementById('submit-word-btn');
    const wordVal = document.getElementById('input-word')?.value.trim();
    const transVal = document.getElementById('input-translation')?.value.trim();
    const langVal = document.getElementById('form-lang-select')?.value;

    if (!wordVal) {
        window.UI.toast('Введите текст единицы', 'error');
        return;
    }
    if (!langVal) {
        window.UI.toast('Сначала добавьте язык на Главной', 'error');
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
        entry_type: addScreenState.entryType,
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
        window.UI.toast(
            res.word.entry_type === 'composition'
                ? 'Композиция сохранена в Корпус'
                : `Сохранено: «${res.word.word}»`,
            'success'
        );

        addScreenState.sessionAdded.unshift({
            entry_type: res.word.entry_type,
            concept_id: res.concept.id,
            word: res.word.word,
            translation: res.word.translation,
            gloss: res.concept.anchor_gloss,
            lang_id: res.word.lang_id
        });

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

        if (window.SmartKeyboard && window.SmartKeyboard.isOpen()) {
            window.SmartKeyboard.syncFromInput();
        }

        if (addScreenState.lockedConceptId && addScreenState.entryType === 'word') {
            const used = new Set((window.APP_STATE.indexes.wordsByConcept.get(addScreenState.lockedConceptId) || []).map(w => w.lang_id));
            const nextLang = (window.APP_STATE.languages || []).find(l => !used.has(l.id));
            if (nextLang) {
                addScreenState.langId = nextLang.id;
                document.getElementById('form-lang-select').value = nextLang.id;
                if (window.SmartKeyboard && window.SmartKeyboard.isOpen()) window.SmartKeyboard.setLanguage(nextLang.id);
            }
        }

        const hdr = document.getElementById('session-counter-hdr');
        if (hdr) hdr.textContent = `Сессия (${addScreenState.sessionAdded.length})`;

        renderSessionHistory();
        runLiveConceptMatcher();
    } catch (err) {
        console.error('[add.js]', err);
        window.UI.toast(`Ошибка: ${err.message}`, 'error');
    } finally {
        submitBtn.disabled = false;
    }
}

window.initAddScreen = initAddScreen;