/**
 * APP.JS — Ядро безопасности, локального кэша (IndexedDB), индексации O(1),
 * разделения «Слово vs Композиция» и универсального редактора единиц с автосохранением при закрытии.
 */

const HTML_ESCAPE_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
};

const Utils = {
    escapeHTML(value) {
        if (value === null || value === undefined) return '';
        return String(value).replace(/[&<>"']/g, ch => HTML_ESCAPE_MAP[ch]);
    },

    formatScriptHTML(value) {
        if (value === null || value === undefined) return '';
        const str = String(value);
        if (window.MultilinguaEgyQuad && window.MultilinguaEgyQuad.hasControls(str)) {
            return window.MultilinguaEgyQuad.formatHTML(str);
        }
        return this.escapeHTML(str);
    },

    hydrateQuadrats(root = document.body) {
        if (window.MultilinguaEgyQuad) {
            requestAnimationFrame(() => window.MultilinguaEgyQuad.refreshAll(root));
        }
    },

    norm(value) {
        return String(value || '').trim().toLowerCase();
    },

    splitTerms(value) {
        if (!value) return [];
        return String(value)
            .split(/[,;/|]+/)
            .map(s => s.replace(/\(.*?\)/g, '').trim().toLowerCase())
            .filter(s => s.length > 0);
    },

    /**
     * Эвристика определения композиции (словосочетания, синонимичного ряда или предложения),
     * если тип явно не задан в БД.
     */
    detectEntryType(wordStr, explicitType = null) {
        if (explicitType === 'word' || explicitType === 'composition') return explicitType;
        const s = String(wordStr || '').trim();
        if (!s) return 'word';
        // Явные признаки предложения или синонимического ряда: знаки конца предложения, запятые/слеши перечислений, >= 3 слов через пробел
        if (/[.!?。！？；;،؟।॥]/.test(s)) return 'composition';
        if (/[,/]/.test(s) && s.length > 4) return 'composition';
        const spaceParts = s.split(/\s+/).filter(Boolean);
        // Исключаем короткие артикли (le pré, der Arsch -> 2 токена, где первый <=3 симв.)
        if (spaceParts.length >= 3) return 'composition';
        if (spaceParts.length === 2 && spaceParts[0].length > 3 && !/^(to|le|la|les|un|une|der|die|das|el|los|las)$/i.test(spaceParts[0])) {
            return 'composition';
        }
        return 'word';
    },

    debounce(fn, delay = 150) {
        let timer = null;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), delay);
        };
    },

    generateConceptId() {
        const rand = Math.random().toString(36).substring(2, 8);
        return `c_${Date.now().toString(36)}_${rand}`;
    }
};

// ============================================================================
// 2. МОДАЛЬНЫЕ ОКНА (С КАРАНДАШИКОМ РЕДАКТИРОВАНИЯ ✎ И АВТОСОХРАНЕНИЕМ ПРИ ЗАКРЫТИИ)
// ============================================================================
const UI = {
    activeBeforeClose: null,

    toast(message, type = 'info', duration = 2200) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const el = document.createElement('div');
        el.className = `toast-item ${type}`;
        el.textContent = message;
        container.appendChild(el);
        setTimeout(() => el.remove(), duration);
    },

    showModal({ title = '', bodyHTML = '', maxWidth = '460px', onEdit = null, editTooltip = 'Редактировать', onBeforeClose = null, onMount = null }) {
        const root = document.getElementById('global-modal-root');
        if (!root) return;

        this.activeBeforeClose = onBeforeClose;

        root.innerHTML = `
            <div class="modal-overlay" id="active-global-overlay">
                <div class="modal-box" style="max-width: ${Utils.escapeHTML(maxWidth)}">
                    <div class="modal-header">
                        <h3 title="${Utils.escapeHTML(title)}">${Utils.escapeHTML(title)}</h3>
                        <div class="modal-header-actions">
                            ${typeof onEdit === 'function' ? `<button type="button" class="edit-pencil-btn" id="global-modal-edit-btn" title="${Utils.escapeHTML(editTooltip)}">✎</button>` : ''}
                            <button type="button" class="close-modal-btn" id="global-modal-close-btn" title="Закрыть">✕</button>
                        </div>
                    </div>
                    <div class="modal-body-scroll" id="global-modal-body">${bodyHTML}</div>
                </div>
            </div>
        `;

        const overlay = document.getElementById('active-global-overlay');
        const closeBtn = document.getElementById('global-modal-close-btn');
        const editBtn = document.getElementById('global-modal-edit-btn');

        let closing = false;
        const close = async () => {
            if (closing) return;
            closing = true;
            if (window.SmartKeyboard && window.SmartKeyboard.isOpen()) {
                window.SmartKeyboard.close();
            }
            if (typeof this.activeBeforeClose === 'function') {
                const fn = this.activeBeforeClose;
                this.activeBeforeClose = null;
                try {
                    await fn();
                } catch (err) {
                    console.error('[UI.closeModal autosave error]', err);
                }
            }
            root.innerHTML = '';
        };

        closeBtn.onclick = close;
        overlay.onclick = (e) => {
            if (e.target === overlay) close();
        };

        if (editBtn && typeof onEdit === 'function') {
            editBtn.onclick = () => onEdit(close);
        }

        const bodyEl = document.getElementById('global-modal-body');
        Utils.hydrateQuadrats(bodyEl);

        if (typeof onMount === 'function') {
            onMount(bodyEl, close);
        }
    },

    async closeModal() {
        const closeBtn = document.getElementById('global-modal-close-btn');
        if (closeBtn) closeBtn.click();
        else {
            const root = document.getElementById('global-modal-root');
            if (root) root.innerHTML = '';
        }
    },

    promptForm({ title, fields, submitLabel = 'Сохранить' }) {
        return new Promise((resolve) => {
            const fieldsHTML = fields.map(f => {
                const val = Utils.escapeHTML(f.value || '');
                const ph = Utils.escapeHTML(f.placeholder || '');
                if (f.type === 'select') {
                    const opts = (f.options || []).map(o =>
                        `<option value="${Utils.escapeHTML(o.value)}" ${String(o.value) === String(f.value) ? 'selected' : ''}>${Utils.escapeHTML(o.label)}</option>`
                    ).join('');
                    return `
                        <div class="modal-field">
                            <label>${Utils.escapeHTML(f.label)}</label>
                            <select name="${Utils.escapeHTML(f.name)}">${opts}</select>
                        </div>
                    `;
                }
                return `
                    <div class="modal-field">
                        <label>${Utils.escapeHTML(f.label)}</label>
                        <input type="${Utils.escapeHTML(f.type || 'text')}" name="${Utils.escapeHTML(f.name)}" value="${val}" placeholder="${ph}" ${f.required ? 'required' : ''}>
                    </div>
                `;
            }).join('');

            const html = `
                <form id="dynamic-prompt-form">
                    ${fieldsHTML}
                    <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:14px;">
                        <button type="button" class="btn-secondary" id="prompt-cancel-btn">Отмена</button>
                        <button type="submit" class="btn-primary">${Utils.escapeHTML(submitLabel)}</button>
                    </div>
                </form>
            `;

            this.showModal({
                title,
                bodyHTML: html,
                onMount: (bodyEl, close) => {
                    const form = bodyEl.querySelector('#dynamic-prompt-form');
                    const firstInput = form.querySelector('input, select');
                    if (firstInput) firstInput.focus();

                    bodyEl.querySelector('#prompt-cancel-btn').onclick = () => {
                        close();
                        resolve(null);
                    };

                    form.onsubmit = (e) => {
                        e.preventDefault();
                        const fd = new FormData(form);
                        const result = {};
                        fields.forEach(f => {
                            result[f.name] = String(fd.get(f.name) || '').trim();
                        });
                        close();
                        resolve(result);
                    };
                }
            });
        });
    },

    /**
     * Универсальная панель редактирования любой единицы (Слово, Композиция, Пример контекста, Строка корпуса).
     * Аналогична панели создания + интегрирована с Умной клавиатурой + АВТОМАТИЧЕСКИ сохраняет изменения при закрытии!
     */
    openUnitEditor({ kind = 'word', item, onSaved = null }) {
        if (!item) return;
        const esc = Utils.escapeHTML;
        const languages = window.APP_STATE?.languages || [];
        const allWords = window.APP_STATE?.words || [];
        const folders = [...new Set(['Общая', item.folder || 'Общая', ...allWords.map(w => w.folder || 'Общая')])];

        if (kind === 'example') {
            const initialSnap = JSON.stringify({
                lang_id: item.lang_id,
                example_text: item.example_text,
                example_translation: item.example_translation,
                example_transcription: item.example_transcription,
                example_comment: item.example_comment,
                example_source: item.example_source
            });

            let bodyRef = null;

            this.showModal({
                title: 'Редактирование примера',
                maxWidth: '480px',
                bodyHTML: `
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        <div class="input-group-row">
                            <input type="text" id="edit-ex-text" class="minimal-input" value="${esc(item.example_text)}" placeholder="Текст примера...">
                            <button type="button" id="edit-ex-ime-btn" class="ime-trigger-btn" title="Открыть умную клавиатуру">⌨️</button>
                            <select id="edit-ex-lang" class="minimal-select">
                                ${languages.map(l => `<option value="${esc(l.id)}" ${l.id === item.lang_id ? 'selected' : ''}>${esc(l.code)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="input-group-row">
                            <input type="text" id="edit-ex-transc" class="minimal-input sub-input" value="${esc(item.example_transcription)}" placeholder="[Транскрипция]">
                        </div>
                        <div class="input-group-row">
                            <input type="text" id="edit-ex-trans" class="minimal-input sub-input" value="${esc(item.example_translation)}" placeholder="Перевод примера...">
                        </div>
                        <div class="input-group-row">
                            <input type="text" id="edit-ex-comment" class="minimal-input sub-input" value="${esc(item.example_comment)}" placeholder="Комментарий...">
                        </div>
                        <div class="input-group-row">
                            <input type="text" id="edit-ex-source" class="minimal-input sub-input" value="${esc(item.example_source)}" placeholder="Источник...">
                        </div>
                    </div>
                `,
                onBeforeClose: async () => {
                    if (!bodyRef) return;
                    const updated = {
                        lang_id: bodyRef.querySelector('#edit-ex-lang')?.value || item.lang_id,
                        example_text: bodyRef.querySelector('#edit-ex-text')?.value.trim() || item.example_text,
                        example_translation: bodyRef.querySelector('#edit-ex-trans')?.value.trim() || '',
                        example_transcription: bodyRef.querySelector('#edit-ex-transc')?.value.trim() || '',
                        example_comment: bodyRef.querySelector('#edit-ex-comment')?.value.trim() || '',
                        example_source: bodyRef.querySelector('#edit-ex-source')?.value.trim() || ''
                    };
                    if (JSON.stringify(updated) !== initialSnap && updated.example_text) {
                        await DataStore.updateExampleUnit(item, updated);
                        UI.toast('Автосохранено', 'success', 1500);
                        if (typeof onSaved === 'function') onSaved(item);
                    }
                },
                onMount: (bodyEl) => {
                    bodyRef = bodyEl;
                    const txtInp = bodyEl.querySelector('#edit-ex-text');
                    const trcInp = bodyEl.querySelector('#edit-ex-transc');
                    const lngSel = bodyEl.querySelector('#edit-ex-lang');
                    const imeBtn = bodyEl.querySelector('#edit-ex-ime-btn');
                    if (imeBtn && window.SmartKeyboard) {
                        imeBtn.onclick = () => window.SmartKeyboard.toggle({
                            wordInput: txtInp,
                            transcInput: trcInp,
                            langId: lngSel.value
                        });
                        lngSel.onchange = () => {
                            if (window.SmartKeyboard.isOpen()) window.SmartKeyboard.setLanguage(lngSel.value);
                        };
                    }
                }
            });
            return;
        }

        // Редактирование Слова или Композиции (аналогично панели создания с нуля + автосохранение при закрытии!)
        const currentEntryType = item.entry_type || 'word';
        const initialWordSnap = JSON.stringify({
            entry_type: currentEntryType,
            lang_id: item.lang_id,
            word: item.word,
            translation: item.translation,
            transcription: item.transcription,
            folder: item.folder || 'Общая',
            part_of_speech: String(item.part_of_speech || ''),
            association: item.association,
            variations: item.variations,
            comment: item.comment,
            source: item.source,
            image_url: item.image_url
        });

        let bodyRef = null;
        let selectedType = currentEntryType;

        const grammarCats = [
            { id: 1, name: 'существительное' },
            { id: 2, name: 'глагол' },
            { id: 3, name: 'прилагательное' },
            { id: 4, name: 'числительное' },
            { id: 5, name: 'местоимение' },
            { id: 6, name: 'имя собственное' },
            { id: 7, name: 'наречие' },
            { id: 8, name: 'другое' }
        ];

        this.showModal({
            title: 'Редактирование единицы',
            maxWidth: '500px',
            bodyHTML: `
                <div>
                    <div class="entry-type-segmented" title="Слова попадают в Облака концептов, а композиции — в Корпус и примеры">
                        <button type="button" class="entry-type-btn ${selectedType === 'word' ? 'active' : ''}" data-etype="word">🧱 Слово</button>
                        <button type="button" class="entry-type-btn ${selectedType === 'composition' ? 'active' : ''}" data-etype="composition">📜 Композиция / Фраза</button>
                    </div>

                    <div class="input-group-row">
                        <input type="text" id="edit-w-word" class="minimal-input" value="${esc(item.word)}" placeholder="Слово или фраза...">
                        <button type="button" id="edit-w-ime-btn" class="ime-trigger-btn" title="Умная фонетическая клавиатура">⌨️</button>
                        <select id="edit-w-lang" class="minimal-select" title="Язык">
                            ${languages.map(l => `<option value="${esc(l.id)}" ${l.id === item.lang_id ? 'selected' : ''}>${esc(l.name)} (${esc(l.code)})</option>`).join('')}
                        </select>
                    </div>

                    <div class="input-group-row">
                        <input type="text" id="edit-w-transc" class="minimal-input sub-input" value="${esc(item.transcription)}" placeholder="[Транскрипция]">
                    </div>

                    <div class="input-group-row">
                        <input type="text" id="edit-w-trans" class="minimal-input sub-input" value="${esc(item.translation)}" placeholder="Перевод...">
                    </div>

                    <div class="grammar-folder-row">
                        <select id="edit-w-pos" class="minimal-select">
                            <option value="">Часть речи...</option>
                            ${grammarCats.map(c => `<option value="${c.id}" ${Number(item.part_of_speech) === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
                        </select>
                        <select id="edit-w-folder" class="minimal-select">
                            ${folders.map(f => `<option value="${esc(f)}" ${f === (item.folder || 'Общая') ? 'selected' : ''}>📁 ${esc(f)}</option>`).join('')}
                        </select>
                    </div>

                    <div class="input-group-row">
                        <input type="text" id="edit-w-assoc" class="minimal-input sub-input" value="${esc(item.association)}" placeholder="💡 Ассоциация...">
                    </div>

                    <div class="input-group-row">
                        <input type="text" id="edit-w-vars" class="minimal-input sub-input" value="${esc(item.variations)}" placeholder="🎲 Варианты / синонимы...">
                    </div>

                    <div class="input-group-row">
                        <textarea id="edit-w-comment" class="minimal-input sub-input" placeholder="💬 Комментарий..." style="height:52px; resize:vertical;">${esc(item.comment)}</textarea>
                    </div>

                    <div class="input-group-row">
                        <input type="text" id="edit-w-source" class="minimal-input sub-input" value="${esc(item.source)}" placeholder="📖 Источник...">
                    </div>

                    <div class="input-group-row" style="margin-bottom:4px;">
                        <input type="url" id="edit-w-img" class="minimal-input sub-input" value="${esc(item.image_url)}" placeholder="🖼️ URL картинки...">
                    </div>
                </div>
            `,
            onBeforeClose: async () => {
                if (!bodyRef) return;
                const nextState = {
                    entry_type: selectedType,
                    lang_id: bodyRef.querySelector('#edit-w-lang')?.value || item.lang_id,
                    word: bodyRef.querySelector('#edit-w-word')?.value.trim() || item.word,
                    translation: bodyRef.querySelector('#edit-w-trans')?.value.trim() || '',
                    transcription: bodyRef.querySelector('#edit-w-transc')?.value.trim() || '',
                    folder: bodyRef.querySelector('#edit-w-folder')?.value || 'Общая',
                    part_of_speech: bodyRef.querySelector('#edit-w-pos')?.value || '',
                    association: bodyRef.querySelector('#edit-w-assoc')?.value.trim() || '',
                    variations: bodyRef.querySelector('#edit-w-vars')?.value.trim() || '',
                    comment: bodyRef.querySelector('#edit-w-comment')?.value.trim() || '',
                    source: bodyRef.querySelector('#edit-w-source')?.value.trim() || '',
                    image_url: bodyRef.querySelector('#edit-w-img')?.value.trim() || ''
                };

                if (JSON.stringify(nextState) !== initialWordSnap && nextState.word) {
                    await DataStore.updateWordUnit(item, nextState);
                    UI.toast('Автосохранено', 'success', 1500);
                    if (typeof onSaved === 'function') onSaved(item);
                    else if (typeof window.switchScreen === 'function') {
                        window.switchScreen(window.APP_STATE.activeScreen, window.APP_STATE.routeParams);
                    }
                }
            },
            onMount: (bodyEl) => {
                bodyRef = bodyEl;
                bodyEl.querySelectorAll('.entry-type-btn').forEach(b => {
                    b.onclick = () => {
                        selectedType = b.dataset.etype;
                        bodyEl.querySelectorAll('.entry-type-btn').forEach(x => x.classList.toggle('active', x === b));
                    };
                });

                const wordInp = bodyEl.querySelector('#edit-w-word');
                const trcInp = bodyEl.querySelector('#edit-w-transc');
                const langSel = bodyEl.querySelector('#edit-w-lang');
                const imeBtn = bodyEl.querySelector('#edit-w-ime-btn');

                if (imeBtn && window.SmartKeyboard) {
                    imeBtn.onclick = () => window.SmartKeyboard.toggle({
                        wordInput: wordInp,
                        transcInput: trcInp,
                        langId: langSel.value
                    });
                    langSel.onchange = () => {
                        if (window.SmartKeyboard.isOpen()) window.SmartKeyboard.setLanguage(langSel.value);
                    };
                }
            }
        });
    }
};

// Закрытие активного модального окна по Escape (с гарантированным срабатыванием автосохранения!)
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.getElementById('active-global-overlay')) {
        if (window.SmartKeyboard && window.SmartKeyboard.isOpen()) return;
        e.preventDefault();
        UI.closeModal();
    }
});

// ============================================================================
// 3. НОРМАЛИЗАЦИЯ ДАННЫХ (С РАЗДЕЛЕНИЕМ СЛОВ И КОМПОЗИЦИЙ)
// ============================================================================
const Normalizer = {
    language(row) {
        const id = String(row.id || row.ID || row.language_code || row.Language_Code || '').trim().toUpperCase();
        return {
            id,
            ID: id,
            name: String(row.language_name || row.Language_Name || id).trim(),
            Language_Name: String(row.language_name || row.Language_Name || id).trim(),
            code: String(row.language_code || row.Language_Code || id).trim().toUpperCase(),
            Language_Code: String(row.language_code || row.Language_Code || id).trim().toUpperCase(),
            font: row.script_font || row.Script_Font_1 || null,
            Script_Font_1: row.script_font || row.Script_Font_1 || null,
            isGlyph: Boolean(row.is_glyph),
            updated_at: row.updated_at || null
        };
    },

    concept(row) {
        const id = String(row.id || row.ID || '').trim();
        const gloss = String(row.anchor_gloss || row.Concept_Name || id).trim();
        return {
            id,
            ID: id,
            anchor_gloss: gloss,
            disambiguation: row.disambiguation || row.Description || null,
            folder: row.folder || row.Folder || 'Общая',
            image_url: row.image_url || row.Image_URL || null,
            updated_at: row.updated_at || null
        };
    },

    word(row) {
        const conceptId = String(row.concept_id || row.Concept_ID || '').trim();
        const langId = String(row.lang_id || row.Lang_ID || '').trim().toUpperCase();
        const word = String(row.word || row.Word || '').trim();
        const translation = row.translation ?? row.Translation ?? '';
        const transcription = row.transcription ?? row.Transcription ?? '';
        const association = row.association ?? row.Association ?? '';
        const variations = row.variations ?? row.Variations ?? '';
        const comment = row.comment ?? row.Comment ?? '';
        const source = row.source ?? row.Source ?? '';
        const folder = String(row.folder || row.Folder || 'Общая').trim();
        const entryType = Utils.detectEntryType(word, row.entry_type || row.Entry_Type || null);

        return {
            id: row.id ?? row.ID,
            entry_type: entryType, // 'word' (элементарный кирпичик) | 'composition' (словосочетание/предложение)
            concept_id: conceptId,
            Concept_ID: conceptId,
            lang_id: langId,
            Lang_ID: langId,
            word,
            Word: word,
            translation: String(translation).trim(),
            Translation: String(translation).trim(),
            transcription: String(transcription).trim(),
            Transcription: String(transcription).trim(),
            part_of_speech: row.part_of_speech ?? row.Part_Of_Speech ?? null,
            Part_Of_Speech: row.part_of_speech ?? row.Part_Of_Speech ?? null,
            folder,
            Folder: folder,
            variations: String(variations).trim(),
            Variations: String(variations).trim(),
            association: String(association).trim(),
            Association: String(association).trim(),
            comment: String(comment).trim(),
            Comment: String(comment).trim(),
            source: String(source).trim(),
            Source: String(source).trim(),
            image_url: row.image_url || row.Image_URL || '',
            Image_URL: row.image_url || row.Image_URL || '',
            repetitions: Number(row.repetitions ?? row.Repetitions ?? 0),
            interval_step: Number(row.interval_step ?? row.Interval_Step ?? 0),
            ease_factor: Number(row.ease_factor ?? 2.5),
            next_review: row.next_review || row.Next_Review || null,
            updated_at: row.updated_at || null,
            _searchBlob: `${word} ${translation} ${transcription} ${association} ${variations} ${source} ${comment} ${folder}`.toLowerCase()
        };
    },

    example(row) {
        let cIds = [];
        if (Array.isArray(row.concept_ids)) cIds = row.concept_ids.map(String);
        else if (row.Concept_ID || row.concept_id) cIds.push(String(row.Concept_ID || row.concept_id));
        if (row.Additional_Concept_IDs) {
            String(row.Additional_Concept_IDs).split(',').forEach(s => {
                if (s.trim()) cIds.push(s.trim());
            });
        }
        return {
            id: row.id,
            lang_id: String(row.lang_id || row.Lang_ID || '').trim().toUpperCase(),
            word_id: row.word_id || null,
            concept_ids: [...new Set(cIds)],
            example_text: String(row.example_text || row.Example_Text || '').trim(),
            example_translation: String(row.example_translation || row.Example_Translation || '').trim(),
            example_transcription: String(row.example_transcription || row.Example_Transcription || '').trim(),
            example_comment: String(row.example_comment || row.Example_Comment || '').trim(),
            example_source: String(row.example_source || row.Example_Source || '').trim(),
            example_font: row.example_font || row.Example_Font || null
        };
    },

    work(row) {
        return {
            id: row.id,
            title: String(row.title || row.Title || '').trim(),
            work_type: row.work_type || 'literature',
            original_lang_id: String(row.original_lang_id || row.Original_Lang_ID || '').trim().toUpperCase(),
            author: String(row.author || row.Author || '').trim(),
            genre: String(row.genre || row.Genre || '').trim()
        };
    },

    unit(row) {
        return {
            id: row.id,
            work_id: row.work_id ?? row.Work_ID,
            unit_order: Number(row.unit_order ?? row.Unit_Order ?? 1),
            lang_id: String(row.lang_id || row.Lang_ID || '').trim().toUpperCase(),
            text_raw: String(row.text_raw || row.Text_Raw || '').trim(),
            transcription: String(row.transcription || row.Transcription || '').trim(),
            translation: String(row.translation || row.Translation || '').trim(),
            literal_translation: String(row.literal_translation || row.Literal_Translation || '').trim()
        };
    },

    token(row) {
        return {
            id: row.id,
            unit_id: row.unit_id ?? row.Unit_ID,
            token_order: Number(row.token_order ?? row.Token_Order ?? 1),
            token_text: String(row.token_text || row.Token_Text || '').trim(),
            transcription: String(row.transcription || row.Transcription || '').trim(),
            glosse: String(row.glosse || row.Glosse || '').trim(),
            word_id: row.word_id ?? row.Word_ID ?? null,
            concept_id: String(row.concept_id || row.Concept_ID || '').trim() || null
        };
    }
};

// ============================================================================
// 4. ЛОКАЛЬНЫЙ КЭШ INDEXED-DB
// ============================================================================
const LocalCache = {
    dbName: 'MultilinguaStudioCache_v3',
    dbVersion: 1,

    open() {
        return new Promise((resolve) => {
            if (!window.indexedDB) return resolve(null);
            const req = indexedDB.open(this.dbName, this.dbVersion);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('snapshot')) db.createObjectStore('snapshot', { keyPath: 'key' });
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => resolve(null);
        });
    },

    async loadSnapshot() {
        const db = await this.open();
        if (!db) return null;
        return new Promise((resolve) => {
            const tx = db.transaction('snapshot', 'readonly');
            const req = tx.objectStore('snapshot').get('app_state');
            req.onsuccess = () => resolve(req.result ? req.result.data : null);
            req.onerror = () => resolve(null);
        });
    },

    async saveSnapshot(stateData) {
        const db = await this.open();
        if (!db) return;
        return new Promise((resolve) => {
            const tx = db.transaction('snapshot', 'readwrite');
            tx.objectStore('snapshot').put({
                key: 'app_state',
                data: {
                    languages: stateData.languages,
                    concepts: stateData.concepts,
                    words: stateData.words,
                    examples: stateData.examples,
                    works: stateData.works,
                    parallel_units: stateData.parallel_units,
                    unit_tokens: stateData.unit_tokens,
                    savedAt: new Date().toISOString()
                }
            });
            tx.oncomplete = () => resolve();
            tx.onerror = () => resolve();
        });
    }
};

// ============================================================================
// 5. ХЭШ-ИНДЕКСАТОР O(1) СО СТРОГИМ РАЗДЕЛЕНИЕМ СЛОВ И КОМПОЗИЦИЙ
// В Облака концептов (wordsByConcept) попадают ТОЛЬКО элементарные СЛОВА!
// Композиции уходят в Корпус/Учебник (compositionsList) и привязываются как примеры!
// ============================================================================
const DataStore = {
    rebuildIndexes() {
        const state = window.APP_STATE;
        const langMap = new Map();
        const conceptMap = new Map();
        const wordsByConcept = new Map();        // СТРОГО элементарные слова (entry_type === 'word')!
        const compositionsByConcept = new Map(); // Словосочетания / предложения, связанные со словами
        const compositionsList = [];             // Полный список композиций для раздела Корпус/Учебник
        const elementaryWordsList = [];          // Полный список элементарных слов
        const wordsByLang = new Map();           // Элементарные слова по языкам (для Главной и Словаря слов)
        const examplesByConcept = new Map();
        const glossToConcepts = new Map();
        const langStats = new Map();

        (state.languages || []).forEach(l => {
            langMap.set(l.id, l);
            wordsByLang.set(l.id, []);
            langStats.set(l.id, { total: 0, unlearned: 0, mastered: 0, review: 0, progress: 0 });
        });

        const addGlossKey = (term, conceptId) => {
            const k = Utils.norm(term);
            if (!k || !conceptId) return;
            if (!glossToConcepts.has(k)) glossToConcepts.set(k, new Set());
            glossToConcepts.get(k).add(conceptId);
        };

        (state.concepts || []).forEach(c => {
            conceptMap.set(c.id, c);
            Utils.splitTerms(c.anchor_gloss).forEach(t => addGlossKey(t, c.id));
            addGlossKey(c.anchor_gloss, c.id);
        });

        const now = Date.now();

        (state.words || []).forEach(w => {
            w._searchBlob = `${w.word} ${w.translation} ${w.transcription} ${w.association} ${w.variations} ${w.source} ${w.comment} ${w.folder}`.toLowerCase();

            if (w.entry_type === 'composition') {
                compositionsList.push(w);
                if (w.concept_id) {
                    if (!compositionsByConcept.has(w.concept_id)) compositionsByConcept.set(w.concept_id, []);
                    compositionsByConcept.get(w.concept_id).push(w);
                }
                return; // НЕ добавляем композиции в облака слов!
            }

            elementaryWordsList.push(w);
            if (!w.concept_id) return;

            if (!conceptMap.has(w.concept_id)) {
                const fallbackGloss = w.translation ? Utils.splitTerms(w.translation)[0] || w.translation : w.word;
                const synth = {
                    id: w.concept_id,
                    ID: w.concept_id,
                    anchor_gloss: fallbackGloss || w.concept_id,
                    disambiguation: null,
                    folder: w.folder || 'Общая',
                    image_url: w.image_url || null
                };
                conceptMap.set(w.concept_id, synth);
                state.concepts.push(synth);
                addGlossKey(synth.anchor_gloss, synth.id);
            }

            if (!wordsByConcept.has(w.concept_id)) wordsByConcept.set(w.concept_id, []);
            wordsByConcept.get(w.concept_id).push(w);

            if (!wordsByLang.has(w.lang_id)) wordsByLang.set(w.lang_id, []);
            wordsByLang.get(w.lang_id).push(w);

            addGlossKey(w.word, w.concept_id);
            addGlossKey(w.translation, w.concept_id);
            Utils.splitTerms(w.translation).forEach(t => addGlossKey(t, w.concept_id));
            Utils.splitTerms(w.variations).forEach(t => addGlossKey(t, w.concept_id));

            if (!langStats.has(w.lang_id)) {
                langStats.set(w.lang_id, { total: 0, unlearned: 0, mastered: 0, review: 0, progress: 0 });
            }
            const st = langStats.get(w.lang_id);
            st.total++;
            if (!w.repetitions || w.repetitions === 0) st.unlearned++;
            if (w.interval_step >= 4) st.mastered++;
            if (w.next_review && new Date(w.next_review).getTime() <= now) st.review++;
        });

        langStats.forEach(st => {
            st.progress = st.total > 0 ? Math.round((st.mastered / st.total) * 100) : 0;
        });

        wordsByConcept.forEach((groupWords, cId) => {
            const concept = conceptMap.get(cId);
            const crossTerms = groupWords.map(gw => `${gw.word} ${gw.translation}`).join(' ').toLowerCase();
            const cGloss = concept ? concept.anchor_gloss.toLowerCase() : '';
            groupWords.forEach(gw => {
                gw._crossBlob = `${cGloss} ${crossTerms}`;
            });
        });

        (state.examples || []).forEach(ex => {
            (ex.concept_ids || []).forEach(cId => {
                if (!examplesByConcept.has(cId)) examplesByConcept.set(cId, []);
                examplesByConcept.get(cId).push(ex);
            });
        });

        // Также связываем композиции как доступные контекстные примеры для соответствующих концептов!
        compositionsList.forEach(comp => {
            const attachAsRef = (cId) => {
                if (!examplesByConcept.has(cId)) examplesByConcept.set(cId, []);
                const list = examplesByConcept.get(cId);
                if (!list.some(e => e._fromCompositionId === comp.id && e.example_text === comp.word)) {
                    list.push({
                        id: `comp_${comp.id}`,
                        _fromCompositionId: comp.id,
                        _sourceWordRef: comp,
                        lang_id: comp.lang_id,
                        concept_ids: [cId],
                        example_text: comp.word,
                        example_translation: comp.translation,
                        example_transcription: comp.transcription,
                        example_comment: comp.comment,
                        example_source: comp.source
                    });
                }
            };
            if (comp.concept_id && wordsByConcept.has(comp.concept_id)) {
                attachAsRef(comp.concept_id);
            }
        });

        state.indexes = {
            langMap,
            conceptMap,
            wordsByConcept,
            compositionsByConcept,
            compositionsList,
            elementaryWordsList,
            wordsByLang,
            examplesByConcept,
            glossToConcepts,
            langStats
        };

        const activeConceptCount = Array.from(wordsByConcept.values()).filter(arr => arr.length > 0).length;
        const cEl = document.getElementById('stat-concepts-count');
        const wEl = document.getElementById('stat-words-count');
        const lEl = document.getElementById('stat-langs-count');
        if (cEl) cEl.textContent = activeConceptCount;
        if (wEl) wEl.textContent = elementaryWordsList.length;
        if (lEl) lEl.textContent = langMap.size;
    },

    findConceptMatches(wordInput, translationInput, limit = 5) {
        const idx = window.APP_STATE?.indexes;
        if (!idx) return [];

        const scores = new Map();
        const bump = (cId, pts, reason) => {
            if (!idx.wordsByConcept.has(cId)) return; // Предлагаем связку только с концептами СЛОВ
            const prev = scores.get(cId);
            if (!prev || prev.score < pts) {
                scores.set(cId, { score: (prev ? prev.score : 0) + pts, reason });
            }
        };

        const transNorm = Utils.norm(translationInput);
        const wordNorm = Utils.norm(wordInput);
        const transTerms = Utils.splitTerms(translationInput);

        if (transNorm && idx.glossToConcepts.has(transNorm)) {
            idx.glossToConcepts.get(transNorm).forEach(cId => bump(cId, 100, 'Точное совпадение'));
        }
        transTerms.forEach(term => {
            if (term.length >= 2 && idx.glossToConcepts.has(term)) {
                idx.glossToConcepts.get(term).forEach(cId => bump(cId, 85, `«${term}»`));
            }
        });
        if (wordNorm && wordNorm.length >= 1 && idx.glossToConcepts.has(wordNorm)) {
            idx.glossToConcepts.get(wordNorm).forEach(cId => bump(cId, 90, `«${wordInput.trim()}»`));
        }

        if (scores.size < 3 && (transNorm.length >= 3 || wordNorm.length >= 3)) {
            const needle = transNorm.length >= 3 ? transNorm : wordNorm;
            for (const [key, cSet] of idx.glossToConcepts.entries()) {
                if (key.startsWith(needle) || (needle.length >= 4 && key.includes(needle))) {
                    cSet.forEach(cId => bump(cId, 40, `«${key}»`));
                    if (scores.size >= 12) break;
                }
            }
        }

        return Array.from(scores.entries())
            .sort((a, b) => b[1].score - a[1].score)
            .slice(0, limit)
            .map(([conceptId, meta]) => ({
                concept: idx.conceptMap.get(conceptId),
                words: idx.wordsByConcept.get(conceptId) || [],
                score: meta.score,
                reason: meta.reason
            }))
            .filter(item => item.concept && item.words.length > 0);
    },

    async fetchAllTableRows(tableName, normalizerFn) {
        const client = window.supabaseClient;
        const pageSize = 1000;
        let from = 0;
        let allRows = [];

        while (true) {
            const { data, error } = await client
                .from(tableName)
                .select('*')
                .range(from, from + pageSize - 1);

            if (error) {
                if (error.code === '42P01' || error.code === 'PGRST205') return [];
                throw error;
            }
            if (!data || data.length === 0) break;
            allRows.push(...data.map(normalizerFn));
            if (data.length < pageSize) break;
            from += pageSize;
        }
        return allRows;
    },

    async saveWordBundle(payload) {
        const client = window.supabaseClient;
        if (!client) throw new Error('Supabase не инициализирован');

        const entryType = payload.entry_type || Utils.detectEntryType(payload.word);
        let savedConcept = null;
        let savedWord = null;
        let savedExamples = [];

        // Для композиций не смешиваем облако концепта со словами (если явно не передан concept_id как ссылка на пример)
        const forceNewForComposition = entryType === 'composition' && !payload.concept_id;

        const rpcArgs = {
            p_concept_id: payload.concept_id || null,
            p_force_new_concept: Boolean(payload.force_new_concept || forceNewForComposition),
            p_anchor_gloss: payload.anchor_gloss || payload.translation || payload.word,
            p_disambiguation: payload.disambiguation || null,
            p_lang_id: payload.lang_id,
            p_word: payload.word,
            p_translation: payload.translation || null,
            p_transcription: payload.transcription || null,
            p_part_of_speech: payload.part_of_speech ? Number(payload.part_of_speech) : null,
            p_folder: payload.folder || 'Общая',
            p_variations: payload.variations || null,
            p_association: payload.association || null,
            p_comment: payload.comment || null,
            p_source: payload.source || null,
            p_image_url: payload.image_url || null,
            p_examples: payload.examples || []
        };

        const { data: rpcData, error: rpcError } = await client.rpc('save_word_with_concept', rpcArgs);

        if (!rpcError && rpcData) {
            savedConcept = Normalizer.concept(rpcData.concept);
            savedWord = Normalizer.word({ ...rpcData.word, entry_type: entryType });
            savedExamples = (rpcData.examples || []).map(Normalizer.example);

            // Если это композиция и в таблице words есть колонка entry_type — фиксируем её в БД
            if (entryType === 'composition' && savedWord.id !== undefined) {
                await client.from('words').update({ entry_type: 'composition' }).eq('id', savedWord.id);
            }
        } else {
            let targetConceptId = payload.concept_id;
            if (!targetConceptId && !payload.force_new_concept && entryType === 'word') {
                const matches = this.findConceptMatches(payload.word, payload.translation, 1);
                if (matches.length > 0 && matches[0].score >= 85) {
                    targetConceptId = matches[0].concept.id;
                    savedConcept = matches[0].concept;
                }
            }

            if (!targetConceptId) {
                targetConceptId = Utils.generateConceptId();
                const gloss = payload.anchor_gloss || payload.translation || payload.word;
                const { data: cData, error: cErr } = await client
                    .from('concepts')
                    .insert([{ id: targetConceptId, anchor_gloss: gloss, folder: payload.folder || 'Общая' }])
                    .select();
                if (cErr) throw cErr;
                savedConcept = Normalizer.concept(cData[0]);
            } else {
                savedConcept = window.APP_STATE.indexes.conceptMap.get(targetConceptId);
            }

            const wordRow = {
                concept_id: targetConceptId,
                lang_id: payload.lang_id,
                word: payload.word,
                translation: payload.translation || null,
                transcription: payload.transcription || null,
                part_of_speech: payload.part_of_speech ? Number(payload.part_of_speech) : null,
                folder: payload.folder || 'Общая',
                variations: payload.variations || null,
                association: payload.association || null,
                comment: payload.comment || null,
                source: payload.source || null,
                image_url: payload.image_url || null,
                entry_type: entryType
            };

            let { data: wData, error: wErr } = await client.from('words').insert([wordRow]).select();
            if (wErr) {
                delete wordRow.entry_type;
                const retry = await client.from('words').insert([wordRow]).select();
                if (retry.error) throw retry.error;
                wData = retry.data;
            }
            savedWord = Normalizer.word({ ...wData[0], entry_type: entryType });
        }

        if (savedConcept && !window.APP_STATE.indexes.conceptMap.has(savedConcept.id)) {
            window.APP_STATE.concepts.push(savedConcept);
        }
        if (savedWord) window.APP_STATE.words.push(savedWord);
        if (savedExamples.length > 0) window.APP_STATE.examples.push(...savedExamples);

        this.rebuildIndexes();
        LocalCache.saveSnapshot(window.APP_STATE);
        return { concept: savedConcept, word: savedWord, examples: savedExamples };
    },

    /**
     * Автосохранение отредактированной единицы (Слова или Композиции)
     */
    async updateWordUnit(wordObj, changes) {
        Object.assign(wordObj, {
            entry_type: changes.entry_type || wordObj.entry_type || 'word',
            lang_id: changes.lang_id,
            Lang_ID: changes.lang_id,
            word: changes.word,
            Word: changes.word,
            translation: changes.translation,
            Translation: changes.translation,
            transcription: changes.transcription,
            Transcription: changes.transcription,
            folder: changes.folder || 'Общая',
            Folder: changes.folder || 'Общая',
            part_of_speech: changes.part_of_speech ? Number(changes.part_of_speech) : null,
            Part_Of_Speech: changes.part_of_speech ? Number(changes.part_of_speech) : null,
            association: changes.association,
            Association: changes.association,
            variations: changes.variations,
            Variations: changes.variations,
            comment: changes.comment,
            Comment: changes.comment,
            source: changes.source,
            Source: changes.source,
            image_url: changes.image_url,
            Image_URL: changes.image_url
        });

        this.rebuildIndexes();
        LocalCache.saveSnapshot(window.APP_STATE);

        if (wordObj.id !== undefined && window.supabaseClient) {
            const dbUpdate = {
                lang_id: wordObj.lang_id,
                word: wordObj.word,
                translation: wordObj.translation || null,
                transcription: wordObj.transcription || null,
                folder: wordObj.folder,
                part_of_speech: wordObj.part_of_speech,
                association: wordObj.association || null,
                variations: wordObj.variations || null,
                comment: wordObj.comment || null,
                source: wordObj.source || null,
                image_url: wordObj.image_url || null,
                entry_type: wordObj.entry_type
            };

            const { error } = await window.supabaseClient.from('words').update(dbUpdate).eq('id', wordObj.id);
            if (error) {
                delete dbUpdate.entry_type;
                await window.supabaseClient.from('words').update(dbUpdate).eq('id', wordObj.id);
            }
        }
    },

    /**
     * Автосохранение отредактированного контекстного примера
     */
    async updateExampleUnit(exObj, changes) {
        if (exObj._sourceWordRef) {
            return this.updateWordUnit(exObj._sourceWordRef, {
                ...exObj._sourceWordRef,
                lang_id: changes.lang_id,
                word: changes.example_text,
                translation: changes.example_translation,
                transcription: changes.example_transcription,
                comment: changes.example_comment,
                source: changes.example_source
            });
        }

        Object.assign(exObj, changes);
        this.rebuildIndexes();
        LocalCache.saveSnapshot(window.APP_STATE);

        if (exObj.id !== undefined && !String(exObj.id).startsWith('comp_') && window.supabaseClient) {
            await window.supabaseClient
                .from('examples')
                .update({
                    lang_id: exObj.lang_id,
                    example_text: exObj.example_text,
                    example_translation: exObj.example_translation || null,
                    example_transcription: exObj.example_transcription || null,
                    example_comment: exObj.example_comment || null,
                    example_source: exObj.example_source || null
                })
                .eq('id', exObj.id);
        }
    },

    async addLanguage({ name, code, font, isGlyph }) {
        const cleanCode = code.trim().toUpperCase();
        const client = window.supabaseClient;

        let saved = null;
        const { data, error } = await client
            .from('languages')
            .insert([{
                id: cleanCode,
                language_name: name.trim(),
                language_code: cleanCode,
                script_font: font || null,
                is_glyph: Boolean(isGlyph)
            }])
            .select();

        if (error) {
            const { data: legData, error: legErr } = await client
                .from('languages')
                .insert([{
                    ID: cleanCode,
                    Language_Name: name.trim(),
                    Language_Code: cleanCode,
                    Script_Font_1: font || null,
                    Words_Count: 0,
                    Mastered_Percentage: 0
                }])
                .select();
            if (legErr) throw legErr;
            saved = Normalizer.language(legData[0]);
        } else {
            saved = Normalizer.language(data[0]);
        }

        window.APP_STATE.languages.push(saved);
        this.rebuildIndexes();
        LocalCache.saveSnapshot(window.APP_STATE);
        return saved;
    },

    async recordWordReview(wordObj, grade) {
        let reps = wordObj.repetitions || 0;
        let step = wordObj.interval_step || 0;
        let ease = wordObj.ease_factor || 2.5;

        if (grade === 0) {
            reps = 0;
            step = 0;
        } else {
            reps += 1;
            step = grade === 3 ? step + 2 : step + 1;
            ease = Math.max(1.3, ease + (0.1 - (3 - grade) * (0.08 + (3 - grade) * 0.02)));
        }

        const daysMap = [0.01, 1, 3, 7, 14, 30, 60, 120];
        const days = daysMap[Math.min(step, daysMap.length - 1)] * (step > 2 ? ease / 2.5 : 1);
        const nextDate = new Date(Date.now() + days * 86400 * 1000).toISOString();

        wordObj.repetitions = reps;
        wordObj.interval_step = step;
        wordObj.ease_factor = Number(ease.toFixed(2));
        wordObj.next_review = nextDate;

        this.rebuildIndexes();
        LocalCache.saveSnapshot(window.APP_STATE);

        if (wordObj.id !== undefined && window.supabaseClient) {
            await window.supabaseClient
                .from('words')
                .update({
                    repetitions: reps,
                    interval_step: step,
                    ease_factor: wordObj.ease_factor,
                    next_review: nextDate
                })
                .eq('id', wordObj.id);
        }
    }
};

window.Utils = Utils;
window.UI = UI;
window.Normalizer = Normalizer;
window.LocalCache = LocalCache;
window.DataStore = DataStore;
