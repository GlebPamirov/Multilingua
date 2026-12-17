/**
 * APP.JS — Ядро безопасности, локального кэша (IndexedDB), индексации O(1)
 * и атомарного обмена данными с Supabase (без лимита 1000 строк).
 */

// ============================================================================
// 1. УТИЛИТЫ И ЗАЩИТА ОТ XSS-УЯЗВИМОСТЕЙ
// ============================================================================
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
// 2. БЕЗОПАСНЫЕ МОДАЛЬНЫЕ ОКНА И ТОСТЫ (ВМЕСТО БРАУЗЕРНЫХ PROMPT / ALERT)
// ============================================================================
const UI = {
    toast(message, type = 'info', duration = 2600) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const el = document.createElement('div');
        el.className = `toast-item ${type}`;
        el.textContent = message;
        container.appendChild(el);
        setTimeout(() => {
            el.remove();
        }, duration);
    },

    showModal({ title = '', bodyHTML = '', maxWidth = '440px', onMount = null }) {
        const root = document.getElementById('global-modal-root');
        if (!root) return;

        root.innerHTML = `
            <div class="modal-overlay" id="active-global-overlay">
                <div class="modal-box" style="max-width: ${Utils.escapeHTML(maxWidth)}">
                    <div class="modal-header">
                        <h3>${Utils.escapeHTML(title)}</h3>
                        <button type="button" class="close-modal-btn" id="global-modal-close-btn">✕</button>
                    </div>
                    <div class="modal-body-scroll" id="global-modal-body">${bodyHTML}</div>
                </div>
            </div>
        `;

        const overlay = document.getElementById('active-global-overlay');
        const closeBtn = document.getElementById('global-modal-close-btn');

        const close = () => { root.innerHTML = ''; };
        closeBtn.onclick = close;
        overlay.onclick = (e) => {
            if (e.target === overlay) close();
        };

        if (typeof onMount === 'function') {
            onMount(document.getElementById('global-modal-body'), close);
        }
    },

    closeModal() {
        const root = document.getElementById('global-modal-root');
        if (root) root.innerHTML = '';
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
                    <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:16px;">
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
    }
};

// ============================================================================
// 3. НОРМАЛИЗАЦИЯ ДАННЫХ (СОВМЕСТИМОСТЬ СО СТАРОЙ И НОВОЙ СХЕМОЙ БД)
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

        return {
            id: row.id ?? row.ID,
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
            // Предвычисленная строка для сверхбыстрого поиска O(N) в словаре
            _searchBlob: `${word} ${translation} ${transcription} ${association} ${variations} ${source} ${comment} ${folder}`.toLowerCase()
        };
    },

    example(row) {
        let cIds = [];
        if (Array.isArray(row.concept_ids)) {
            cIds = row.concept_ids.map(String);
        } else if (row.Concept_ID || row.concept_id) {
            cIds.push(String(row.Concept_ID || row.concept_id));
        }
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
// 4. INDEXED-DB КЭШ ДЛЯ МГНОВЕННОГО ЗАПУСКА И ОГРОМНЫХ БАЗ СЛОВ
// ============================================================================
const LocalCache = {
    dbName: 'MultilinguaStudioCache_v2',
    dbVersion: 1,

    open() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) return resolve(null);
            const req = indexedDB.open(this.dbName, this.dbVersion);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('snapshot')) {
                    db.createObjectStore('snapshot', { keyPath: 'key' });
                }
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
// 5. ХЭШ-ИНДЕКСАТОР O(1) И АВТОМАТИЧЕСКИЙ ПОИСК СВЯЗЕЙ МЕЖДУ ЯЗЫКАМИ
// ============================================================================
const DataStore = {
    rebuildIndexes() {
        const state = window.APP_STATE;
        const langMap = new Map();
        const conceptMap = new Map();
        const wordsByConcept = new Map();
        const wordsByLang = new Map();
        const examplesByConcept = new Map();
        const glossToConcepts = new Map(); // normTerm -> Set<conceptId>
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
            if (!w.concept_id) return;

            // Авто-синтез виртуального объекта концепта, если в БД были старые слова без записи в concepts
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

            // Индексируем слово и все варианты перевода для мгновенного связывания с другими языками
            addGlossKey(w.word, w.concept_id);
            addGlossKey(w.translation, w.concept_id);
            Utils.splitTerms(w.translation).forEach(t => addGlossKey(t, w.concept_id));
            Utils.splitTerms(w.variations).forEach(t => addGlossKey(t, w.concept_id));

            // Статистика по языку за один проход O(N)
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

        // Обогащаем поисковый блоб каждого слова эквивалентами из того же концепта (для O(1) кросс-поиска)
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

        state.indexes = {
            langMap,
            conceptMap,
            wordsByConcept,
            wordsByLang,
            examplesByConcept,
            glossToConcepts,
            langStats
        };

        // Обновляем счетчики в сайдбаре ПК
        const cEl = document.getElementById('stat-concepts-count');
        const wEl = document.getElementById('stat-words-count');
        const lEl = document.getElementById('stat-langs-count');
        if (cEl) cEl.textContent = conceptMap.size;
        if (wEl) wEl.textContent = (state.words || []).length;
        if (lEl) lEl.textContent = langMap.size;
    },

    /**
     * Мгновенный поиск подходящих концептов для авто-связывания при вводе слова или перевода
     */
    findConceptMatches(wordInput, translationInput, limit = 5) {
        const idx = window.APP_STATE?.indexes;
        if (!idx) return [];

        const scores = new Map(); // conceptId -> { score, reason }
        const bump = (cId, pts, reason) => {
            const prev = scores.get(cId);
            if (!prev || prev.score < pts) {
                scores.set(cId, { score: (prev ? prev.score : 0) + pts, reason });
            }
        };

        const transNorm = Utils.norm(translationInput);
        const wordNorm = Utils.norm(wordInput);
        const transTerms = Utils.splitTerms(translationInput);

        // 1. Точное совпадение по переводу / опорному смыслу (высший приоритет)
        if (transNorm && idx.glossToConcepts.has(transNorm)) {
            idx.glossToConcepts.get(transNorm).forEach(cId => bump(cId, 100, 'Точное совпадение перевода'));
        }
        transTerms.forEach(term => {
            if (term.length >= 2 && idx.glossToConcepts.has(term)) {
                idx.glossToConcepts.get(term).forEach(cId => bump(cId, 85, `Общее значение «${term}»`));
            }
        });

        // 2. Совпадение самого введенного слова (например, межъязыковой когнат или иероглиф 水)
        if (wordNorm && wordNorm.length >= 1 && idx.glossToConcepts.has(wordNorm)) {
            idx.glossToConcepts.get(wordNorm).forEach(cId => bump(cId, 90, `Совпадение графики/слова «${wordInput.trim()}»`));
        }

        // 3. Префиксный поиск, если точных хитов мало и длина запроса >= 3
        if (scores.size < 3 && (transNorm.length >= 3 || wordNorm.length >= 3)) {
            const needle = transNorm.length >= 3 ? transNorm : wordNorm;
            for (const [key, cSet] of idx.glossToConcepts.entries()) {
                if (key.startsWith(needle) || (needle.length >= 4 && key.includes(needle))) {
                    cSet.forEach(cId => bump(cId, 40, `Похожий концепт «${key}»`));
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
            .filter(item => item.concept);
    },

    /**
     * Пагинированная выгрузка всех строк таблицы (снимает жесткий лимит 1000 строк Supabase!)
     */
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
                // Если таблица еще не создана в старой схеме БД (например, works), возвращаем пустой массив без падения
                if (error.code === '42P01' || error.code === 'PGRST205') {
                    console.warn(`[DataStore] Таблица "${tableName}" пока отсутствует в БД.`);
                    return [];
                }
                throw error;
            }

            if (!data || data.length === 0) break;
            allRows.push(...data.map(normalizerFn));
            if (data.length < pageSize) break;
            from += pageSize;
        }
        return allRows;
    },

    /**
     * Атомарное сохранение слова с авто-привязкой к концепту (RPC + Fallback + Optimistic Cache)
     */
    async saveWordBundle(payload) {
        const client = window.supabaseClient;
        if (!client) throw new Error('Supabase клиент не инициализирован');

        let savedConcept = null;
        let savedWord = null;
        let savedExamples = [];

        // Попытка 1: Атомарный вызов новой хранимой функции save_word_with_concept
        const rpcArgs = {
            p_concept_id: payload.concept_id || null,
            p_force_new_concept: Boolean(payload.force_new_concept),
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
            savedWord = Normalizer.word(rpcData.word);
            savedExamples = (rpcData.examples || []).map(Normalizer.example);
        } else {
            // Fallback для старой схемы БД до запуска SQL-миграции
            console.warn('[DataStore] RPC save_word_with_concept недоступен, используем прямой режим записи:', rpcError?.message);

            let targetConceptId = payload.concept_id;
            if (!targetConceptId && !payload.force_new_concept) {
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

                if (cErr) {
                    // Попытка со старыми именами колонок PascalCase
                    const { data: legacyC, error: legacyCErr } = await client
                        .from('concepts')
                        .insert([{ ID: targetConceptId, Concept_Name: gloss, Description: payload.disambiguation || null }])
                        .select();
                    if (legacyCErr) throw legacyCErr;
                    savedConcept = Normalizer.concept(legacyC[0]);
                } else {
                    savedConcept = Normalizer.concept(cData[0]);
                }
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
                image_url: payload.image_url || null
            };

            const { data: wData, error: wErr } = await client.from('words').insert([wordRow]).select();
            if (wErr) {
                // Legacy PascalCase fallback
                const legacyWord = {
                    Concept_ID: targetConceptId,
                    Lang_ID: payload.lang_id,
                    Word: payload.word,
                    Translation: payload.translation || null,
                    Transcription: payload.transcription || null,
                    Part_Of_Speech: payload.part_of_speech ? Number(payload.part_of_speech) : null,
                    Folder: payload.folder || 'Общая',
                    Variations: payload.variations || null,
                    Association: payload.association || null,
                    Comment: payload.comment || null,
                    Source: payload.source || null,
                    Image_URL: payload.image_url || null
                };
                const { data: lwData, error: lwErr } = await client.from('words').insert([legacyWord]).select();
                if (lwErr) throw lwErr;
                savedWord = Normalizer.word(lwData[0]);
            } else {
                savedWord = Normalizer.word(wData[0]);
            }
        }

        // Мгновенно обновляем локальный стейт без повторного скачивания всей базы!
        if (savedConcept && !window.APP_STATE.indexes.conceptMap.has(savedConcept.id)) {
            window.APP_STATE.concepts.push(savedConcept);
        }
        if (savedWord) {
            window.APP_STATE.words.push(savedWord);
        }
        if (savedExamples.length > 0) {
            window.APP_STATE.examples.push(...savedExamples);
        }

        this.rebuildIndexes();
        LocalCache.saveSnapshot(window.APP_STATE);

        return { concept: savedConcept, word: savedWord, examples: savedExamples };
    },

    /**
     * Добавление нового языка с поддержкой новой и старой схемы
     */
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

    /**
     * Обновление прогресса слова по алгоритму интервального повторения SM-2
     */
    async recordWordReview(wordObj, grade) {
        // grade: 0 = забыл, 1 = трудно, 2 = хорошо, 3 = легко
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
