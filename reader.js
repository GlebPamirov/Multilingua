/**
 * READER.JS — Корпус текстов, композиции слов (словосочетания, синонимические ряды, предложения)
 * и универсальный разговорник/учебник.
 * - Все пояснения убраны в нативные всплывающие подсказки (title) при наведении
 * - Любая композиция и параллельная строка редактируется по карандашику ✎ с автосохранением при закрытии
 */

const DEMO_CORPUS = [
    {
        id: 'demo_basho',
        title: 'Мацуо Басё — 古池や',
        work_type: 'literature',
        original_lang_id: 'JA',
        author: '1686',
        units: [
            {
                unit_order: 1,
                lang_id: 'JA',
                text_raw: '古池や 蛙飛びこむ 水の音',
                transcription: 'furu ike ya / kawazu tobikomu / mizu no oto',
                translation: 'Старый пруд. Прыгнула в воду лягушка — всплеск в тишине.',
                tokens: [
                    { token_text: '古池', transcription: 'furuike', glosse: 'старый пруд' },
                    { token_text: 'や', transcription: 'ya', glosse: 'кирэдзи' },
                    { token_text: '蛙', transcription: 'kawazu', glosse: 'лягушка' },
                    { token_text: '飛びこむ', transcription: 'tobikomu', glosse: 'впрыгивать' },
                    { token_text: '水', transcription: 'mizu', glosse: 'вода' },
                    { token_text: 'の音', transcription: 'no oto', glosse: 'звук' }
                ]
            }
        ]
    }
];

let readerState = {
    filterType: 'compositions', // 'compositions' | 'all' | 'literature' | 'phrasebook' | 'textbook'
    selectedWorkId: null
};

function initReader(container) {
    const comps = window.APP_STATE?.indexes?.compositionsList || [];
    if (comps.length === 0 && readerState.filterType === 'compositions') {
        readerState.filterType = 'all';
    }
    const works = getEffectiveWorks();
    if (!readerState.selectedWorkId && works.length > 0) {
        readerState.selectedWorkId = String(works[0].id);
    }
    renderReaderWorkspace(container);
}

function getEffectiveWorks() {
    const dbWorks = window.APP_STATE?.works || [];
    return dbWorks.length > 0 ? dbWorks : DEMO_CORPUS;
}

function renderReaderWorkspace(container) {
    const esc = window.Utils.escapeHTML;
    const fmt = (s) => window.Utils.formatScriptHTML(s);
    const comps = window.APP_STATE?.indexes?.compositionsList || [];
    const allWorks = getEffectiveWorks();

    const filteredWorks = allWorks.filter(w =>
        readerState.filterType === 'all' || w.work_type === readerState.filterType
    );

    const activeWork = filteredWorks.find(w => String(w.id) === String(readerState.selectedWorkId)) || filteredWorks[0] || null;
    if (activeWork) readerState.selectedWorkId = String(activeWork.id);

    const units = activeWork ? getUnitsForWork(activeWork) : [];

    container.innerHTML = `
        <div class="studio-split-layout">
            <div class="studio-panel">
                <div class="section-toolbar" style="margin-bottom:10px;">
                    <strong style="font-size:0.95rem;">Корпус и Учебник</strong>
                    <div style="display:flex; gap:6px;">
                        <button type="button" id="add-new-comp-btn" class="btn-secondary" style="padding:6px 10px; font-size:0.78rem;" title="Добавить словосочетание или предложение">+ Фраза</button>
                        <button type="button" id="add-new-work-btn" class="btn-primary" style="padding:6px 11px; font-size:0.78rem;" title="Создать произведение или урок">+ Текст</button>
                    </div>
                </div>

                <div class="optional-fields-toggles" style="margin-top:0;">
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'compositions' ? 'active' : ''}" data-wtype="compositions" title="Словосочетания, синонимические ряды и отдельные предложения">Фразы (${comps.length})</button>
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'all' ? 'active' : ''}" data-wtype="all" title="Все параллельные тексты">Тексты</button>
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'phrasebook' ? 'active' : ''}" data-wtype="phrasebook" title="Разделы универсального разговорника">Разговорник</button>
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'textbook' ? 'active' : ''}" data-wtype="textbook" title="Грамматические и лексические уроки">Учебник</button>
                </div>

                ${readerState.filterType !== 'compositions' ? `
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        ${filteredWorks.map(w => `
                            <div class="dict-item ${String(w.id) === String(readerState.selectedWorkId) ? 'selected' : ''}" data-wid="${esc(w.id)}">
                                <div class="dict-item-top">
                                    <strong style="font-size:0.95rem;">${esc(w.title)}</strong>
                                    <span class="dict-lang-tag">${esc(w.original_lang_id || 'MULTI')}</span>
                                </div>
                                ${w.author ? `<div style="font-size:0.76rem; color:var(--text-muted); margin-top:2px;">${esc(w.author)}</div>` : ''}
                            </div>
                        `).join('') || '<div class="empty-notify">Нет текстов.</div>'}
                    </div>
                ` : `
                    <div style="font-size:0.82rem; color:var(--text-muted);">
                        Композиций и предложений: <b>${comps.length}</b>
                    </div>
                `}
            </div>

            <div>
                ${readerState.filterType === 'compositions' ? `
                    <div style="display:flex; flex-direction:column; gap:10px;">
                        ${comps.map((c, i) => `
                            <div class="unit-stanza-card comp-card-row" data-cidx="${i}" title="Двойной клик или карандаш — редактировать композицию">
                                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                                    <div class="unit-original-line">${fmt(c.word)}</div>
                                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                                        <span class="dict-lang-tag">${esc(c.lang_id)}</span>
                                        <button type="button" class="edit-pencil-btn comp-edit-btn" data-cidx="${i}" title="Редактировать (автосохранение при закрытии)">✎</button>
                                    </div>
                                </div>
                                ${c.transcription ? `<div class="unit-transc-line">[${esc(c.transcription)}]</div>` : ''}
                                ${c.translation ? `<div class="unit-translation-line">${esc(c.translation)}</div>` : ''}
                            </div>
                        `).join('') || '<div class="studio-panel empty-notify">Пока нет сохраненных словосочетаний и предложений.</div>'}
                    </div>
                ` : (activeWork ? `
                    <div class="studio-panel" style="margin-bottom:12px;">
                        <div class="section-toolbar" style="margin-bottom:0;">
                            <h2 style="font-size:1.08rem; font-weight:800;">${esc(activeWork.title)}</h2>
                            ${!String(activeWork.id).startsWith('demo_') ? `
                                <button type="button" id="add-parallel-unit-btn" class="btn-secondary" title="Добавить параллельную строфу или фразу">＋ Строка</button>
                            ` : ''}
                        </div>
                    </div>
                    ${units.map((u, uIdx) => renderParallelUnitHTML(u, uIdx, !String(activeWork.id).startsWith('demo_'))).join('') || '<div class="studio-panel empty-notify">Нет строк.</div>'}
                ` : '<div class="studio-panel empty-notify">Выберите материал.</div>')}
            </div>
        </div>
    `;

    window.Utils.hydrateQuadrats(container);
    bindReaderEvents(container, activeWork, comps, units);
}

function getUnitsForWork(work) {
    if (work.units) return work.units;
    const allUnits = (window.APP_STATE?.parallel_units || []).filter(u => String(u.work_id) === String(work.id));
    allUnits.sort((a, b) => a.unit_order - b.unit_order);
    const allTokens = window.APP_STATE?.unit_tokens || [];

    return allUnits.map(u => ({
        ...u,
        tokens: allTokens
            .filter(t => String(t.unit_id) === String(u.id))
            .sort((a, b) => a.token_order - b.token_order)
    }));
}

function renderParallelUnitHTML(unit, uIdx, editable = false) {
    const esc = window.Utils.escapeHTML;
    const fmt = (s) => window.Utils.formatScriptHTML(s);
    const tokens = unit.tokens || [];

    const tokensHTML = tokens.length > 0 ? `
        <div class="tokens-strip">
            ${tokens.map(t => {
                const matches = window.DataStore.findConceptMatches(t.token_text, t.glosse, 1);
                const linkedConceptId = t.concept_id || (matches[0]?.score >= 85 ? matches[0].concept.id : '');
                const tip = linkedConceptId ? 'Перейти в облако концепта' : 'Добавить слово в словарь концептов';
                return `
                    <button type="button" class="token-chip ${linkedConceptId ? 'linked' : ''}"
                            title="${esc(tip)}"
                            data-surface="${esc(t.token_text)}"
                            data-gloss="${esc(t.glosse)}"
                            data-lang="${esc(unit.lang_id || '')}"
                            data-cid="${esc(linkedConceptId)}">
                        <span class="token-surface">${fmt(t.token_text)}</span>
                        <span class="token-gloss">${esc(t.glosse || t.transcription || '•')}</span>
                    </button>
                `;
            }).join('')}
        </div>
    ` : '';

    return `
        <div class="unit-stanza-card parallel-unit-row" data-uidx="${uIdx}" ${editable ? 'title="Двойной клик или карандаш — редактировать строку"' : ''}>
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                <div class="unit-original-line">${fmt(unit.text_raw)}</div>
                ${editable ? `<button type="button" class="edit-pencil-btn unit-edit-btn" data-uidx="${uIdx}" title="Редактировать строку (автосохранение при закрытии)">✎</button>` : ''}
            </div>
            ${unit.transcription ? `<div class="unit-transc-line">[${esc(unit.transcription)}]</div>` : ''}
            ${tokensHTML}
            <div class="unit-translation-line">${esc(unit.translation)}</div>
        </div>
    `;
}

/**
 * Редактор параллельной строки корпуса с автосохранением при закрытии модального окна
 */
function openParallelUnitEditor(unit, onSaved) {
    if (!unit || !unit.id) return;
    const esc = window.Utils.escapeHTML;
    const initialSnap = JSON.stringify({
        text_raw: unit.text_raw,
        transcription: unit.transcription || '',
        translation: unit.translation || ''
    });

    let bodyRef = null;

    window.UI.showModal({
        title: 'Редактирование строки корпуса',
        maxWidth: '500px',
        bodyHTML: `
            <div style="display:flex; flex-direction:column; gap:8px;">
                <div class="input-group-row">
                    <input type="text" id="edit-pu-raw" class="minimal-input" value="${esc(unit.text_raw)}" placeholder="Оригинальная строка...">
                    <button type="button" id="edit-pu-ime-btn" class="ime-trigger-btn" title="Умная клавиатура">⌨️</button>
                </div>
                <div class="input-group-row">
                    <input type="text" id="edit-pu-transc" class="minimal-input sub-input" value="${esc(unit.transcription || '')}" placeholder="[Транскрипция]">
                </div>
                <div class="input-group-row">
                    <textarea id="edit-pu-trans" class="minimal-input sub-input" placeholder="Перевод строки..." style="height:64px; resize:vertical;">${esc(unit.translation || '')}</textarea>
                </div>
            </div>
        `,
        onBeforeClose: async () => {
            if (!bodyRef) return;
            const nextState = {
                text_raw: bodyRef.querySelector('#edit-pu-raw')?.value.trim() || unit.text_raw,
                transcription: bodyRef.querySelector('#edit-pu-transc')?.value.trim() || '',
                translation: bodyRef.querySelector('#edit-pu-trans')?.value.trim() || unit.translation
            };
            if (JSON.stringify(nextState) !== initialSnap && nextState.text_raw) {
                const target = (window.APP_STATE?.parallel_units || []).find(u => String(u.id) === String(unit.id));
                if (target) Object.assign(target, nextState);
                window.LocalCache.saveSnapshot(window.APP_STATE);

                if (window.supabaseClient) {
                    await window.supabaseClient
                        .from('parallel_units')
                        .update({
                            text_raw: nextState.text_raw,
                            transcription: nextState.transcription || null,
                            translation: nextState.translation
                        })
                        .eq('id', unit.id);
                }
                window.UI.toast('Автосохранено', 'success', 1500);
                if (typeof onSaved === 'function') onSaved();
            }
        },
        onMount: (bodyEl) => {
            bodyRef = bodyEl;
            const rawInp = bodyEl.querySelector('#edit-pu-raw');
            const trcInp = bodyEl.querySelector('#edit-pu-transc');
            const imeBtn = bodyEl.querySelector('#edit-pu-ime-btn');
            if (imeBtn && window.SmartKeyboard) {
                imeBtn.onclick = () => window.SmartKeyboard.toggle({
                    wordInput: rawInp,
                    transcInput: trcInp,
                    langId: unit.lang_id || null
                });
            }
        }
    });
}

function bindReaderEvents(container, activeWork, comps, units = []) {
    container.querySelectorAll('[data-wtype]').forEach(btn => {
        btn.onclick = () => {
            readerState.filterType = btn.dataset.wtype;
            renderReaderWorkspace(container);
        };
    });

    container.querySelectorAll('[data-wid]').forEach(card => {
        card.onclick = () => {
            readerState.selectedWorkId = card.dataset.wid;
            renderReaderWorkspace(container);
        };
    });

    const addCompBtn = document.getElementById('add-new-comp-btn');
    if (addCompBtn) {
        addCompBtn.onclick = () => window.switchScreen('add', { entryType: 'composition' });
    }

    // Редактирование композиций по карандашику или двойному клику (автосохранение при закрытии)
    const openCompEdit = (idxNum) => {
        const compObj = comps[idxNum];
        if (compObj) {
            window.UI.openUnitEditor({
                kind: 'word',
                item: compObj,
                onSaved: () => renderReaderWorkspace(container)
            });
        }
    };
    container.querySelectorAll('.comp-edit-btn').forEach(b => {
        b.onclick = (e) => { e.stopPropagation(); openCompEdit(Number(b.dataset.cidx)); };
    });
    container.querySelectorAll('.comp-card-row').forEach(r => {
        r.ondblclick = () => openCompEdit(Number(r.dataset.cidx));
    });

    // Редактирование параллельных строк произведения по карандашику или двойному клику
    const openUnitEdit = (uIdxNum) => {
        const uObj = units[uIdxNum];
        if (uObj && uObj.id) {
            openParallelUnitEditor(uObj, () => renderReaderWorkspace(container));
        }
    };
    container.querySelectorAll('.unit-edit-btn').forEach(b => {
        b.onclick = (e) => { e.stopPropagation(); openUnitEdit(Number(b.dataset.uidx)); };
    });
    container.querySelectorAll('.parallel-unit-row').forEach(r => {
        if (activeWork && !String(activeWork.id).startsWith('demo_')) {
            r.ondblclick = (e) => {
                if (e.target.closest('.token-chip')) return;
                openUnitEdit(Number(r.dataset.uidx));
            };
        }
    });

    container.querySelectorAll('.token-chip').forEach(chip => {
        chip.onclick = () => {
            const cid = chip.dataset.cid;
            const surface = chip.dataset.surface;
            const gloss = chip.dataset.gloss;
            const lang = chip.dataset.lang;

            if (cid && window.APP_STATE.indexes?.conceptMap.has(cid)) {
                window.switchScreen('cards', { conceptId: cid });
            } else {
                window.switchScreen('add', { langId: lang, entryType: 'word' });
                setTimeout(() => {
                    const wInp = document.getElementById('input-word');
                    const tInp = document.getElementById('input-translation');
                    if (wInp) wInp.value = surface;
                    if (tInp) {
                        tInp.value = gloss;
                        tInp.dispatchEvent(new Event('input'));
                    }
                }, 50);
            }
        };
    });

    const addWorkBtn = document.getElementById('add-new-work-btn');
    if (addWorkBtn) {
        addWorkBtn.onclick = async () => {
            const langs = window.APP_STATE?.languages || [];
            const res = await window.UI.promptForm({
                title: 'Новый материал',
                fields: [
                    { name: 'title', label: 'Название', required: true },
                    {
                        name: 'work_type',
                        label: 'Раздел',
                        type: 'select',
                        value: 'literature',
                        options: [
                            { value: 'literature', label: 'Литературный текст' },
                            { value: 'phrasebook', label: 'Разговорник' },
                            { value: 'textbook', label: 'Учебник' }
                        ]
                    },
                    {
                        name: 'original_lang_id',
                        label: 'Язык',
                        type: 'select',
                        value: langs[0]?.id || 'LA',
                        options: langs.length > 0
                            ? langs.map(l => ({ value: l.id, label: `${l.name} (${l.code})` }))
                            : [{ value: 'LA', label: 'LA' }]
                    },
                    { name: 'author', label: 'Автор / Источник' }
                ],
                submitLabel: 'Создать'
            });

            if (res && res.title) {
                try {
                    const { data, error } = await window.supabaseClient
                        .from('works')
                        .insert([{
                            title: res.title,
                            work_type: res.work_type,
                            original_lang_id: res.original_lang_id,
                            author: res.author || null
                        }])
                        .select();
                    if (error) throw error;
                    const normWork = window.Normalizer.work(data[0]);
                    window.APP_STATE.works.push(normWork);
                    window.LocalCache.saveSnapshot(window.APP_STATE);
                    readerState.filterType = 'all';
                    readerState.selectedWorkId = String(normWork.id);
                    renderReaderWorkspace(container);
                } catch (err) {
                    window.UI.toast(`Ошибка: ${err.message}`, 'error');
                }
            }
        };
    }

    const addUnitBtn = document.getElementById('add-parallel-unit-btn');
    if (addUnitBtn && activeWork) {
        addUnitBtn.onclick = async () => {
            const existingCount = getUnitsForWork(activeWork).length;
            const res = await window.UI.promptForm({
                title: activeWork.title,
                fields: [
                    { name: 'text_raw', label: 'Оригинал', required: true },
                    { name: 'transcription', label: 'Транскрипция' },
                    { name: 'translation', label: 'Перевод', required: true },
                    { name: 'tokens_raw', label: 'Токены (слово=перевод; слово2=перевод2)' }
                ],
                submitLabel: 'Добавить'
            });

            if (res && res.text_raw && res.translation) {
                try {
                    const { data: uData, error: uErr } = await window.supabaseClient
                        .from('parallel_units')
                        .insert([{
                            work_id: activeWork.id,
                            unit_order: existingCount + 1,
                            lang_id: activeWork.original_lang_id || null,
                            text_raw: res.text_raw,
                            transcription: res.transcription || null,
                            translation: res.translation
                        }])
                        .select();
                    if (uErr) throw uErr;

                    const savedUnit = window.Normalizer.unit(uData[0]);
                    window.APP_STATE.parallel_units.push(savedUnit);

                    if (res.tokens_raw) {
                        const pairs = res.tokens_raw.split(';').map(s => s.trim()).filter(Boolean);
                        const tokenPayloads = pairs.map((pair, idx) => {
                            const [surface, gloss] = pair.split('=').map(x => (x || '').trim());
                            const match = window.DataStore.findConceptMatches(surface, gloss, 1)[0];
                            return {
                                unit_id: savedUnit.id,
                                token_order: idx + 1,
                                token_text: surface,
                                glosse: gloss || null,
                                concept_id: match && match.score >= 85 ? match.concept.id : null
                            };
                        });
                        if (tokenPayloads.length > 0) {
                            const { data: tData } = await window.supabaseClient.from('unit_tokens').insert(tokenPayloads).select();
                            if (tData) window.APP_STATE.unit_tokens.push(...tData.map(window.Normalizer.token));
                        }
                    }

                    window.LocalCache.saveSnapshot(window.APP_STATE);
                    renderReaderWorkspace(container);
                } catch (err) {
                    window.UI.toast(`Ошибка: ${err.message}`, 'error');
                }
            }
        };
    }
}

window.initReader = initReader;