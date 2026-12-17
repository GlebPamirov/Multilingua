/**
 * READER.JS — Параллельный корпус классических текстов, универсальный разговорник и учебник.
 * Работает с таблицами works, parallel_units и unit_tokens из новой схемы БД,
 * связывая каждое слово в строке с облаками концептов (FluidConceptCloud).
 */

const DEMO_CORPUS = [
    {
        id: 'demo_basho',
        title: 'Мацуо Басё — Старый пруд (古池や)',
        work_type: 'literature',
        original_lang_id: 'JA',
        author: 'Мацуо Басё (1686)',
        units: [
            {
                unit_order: 1,
                lang_id: 'JA',
                text_raw: '古池や 蛙飛びこむ 水の音',
                transcription: 'furu ike ya / kawazu tobikomu / mizu no oto',
                translation: 'Старый пруд. Прыгнула в воду лягушка — всплеск в тишине.',
                tokens: [
                    { token_text: '古池', transcription: 'furuike', glosse: 'старый пруд' },
                    { token_text: 'や', transcription: 'ya', glosse: 'режущая частица (кирэдзи)' },
                    { token_text: '蛙', transcription: 'kawazu', glosse: 'лягушка' },
                    { token_text: '飛びこむ', transcription: 'tobikomu', glosse: 'впрыгивать' },
                    { token_text: '水', transcription: 'mizu', glosse: 'вода' },
                    { token_text: 'の音', transcription: 'no oto', glosse: 'звук / всплеск' }
                ]
            }
        ]
    },
    {
        id: 'demo_phrasebook',
        title: 'Универсальный разговорник: Базовые концепты в пути',
        work_type: 'phrasebook',
        original_lang_id: 'LA',
        author: 'Базовый курс',
        units: [
            {
                unit_order: 1,
                lang_id: 'LA',
                text_raw: 'Ubi est aqua pura et domus hospitis?',
                transcription: 'u-bi est a-kwa pu-ra et do-mus hos-pi-tis',
                translation: 'Где здесь чистая вода и гостевой дом?',
                tokens: [
                    { token_text: 'Ubi', transcription: 'ubi', glosse: 'где' },
                    { token_text: 'aqua', transcription: 'aqua', glosse: 'вода' },
                    { token_text: 'pura', transcription: 'pura', glosse: 'чистая' },
                    { token_text: 'domus', transcription: 'domus', glosse: 'дом' }
                ]
            }
        ]
    }
];

let readerState = {
    filterType: 'all', // 'all' | 'literature' | 'phrasebook' | 'textbook'
    selectedWorkId: null
};

function initReader(container) {
    const works = getEffectiveWorks();
    if (!readerState.selectedWorkId && works.length > 0) {
        readerState.selectedWorkId = String(works[0].id);
    }
    renderReaderWorkspace(container);
}

function getEffectiveWorks() {
    const dbWorks = window.APP_STATE?.works || [];
    if (dbWorks.length > 0) return dbWorks;
    return DEMO_CORPUS;
}

function renderReaderWorkspace(container) {
    const esc = window.Utils.escapeHTML;
    const allWorks = getEffectiveWorks();
    const isDemo = (window.APP_STATE?.works || []).length === 0;

    const filteredWorks = allWorks.filter(w =>
        readerState.filterType === 'all' || w.work_type === readerState.filterType
    );

    const activeWork = filteredWorks.find(w => String(w.id) === String(readerState.selectedWorkId)) || filteredWorks[0] || null;
    if (activeWork) readerState.selectedWorkId = String(activeWork.id);

    const units = activeWork ? getUnitsForWork(activeWork) : [];

    container.innerHTML = `
        <div class="studio-split-layout">
            <!-- ЛЕВАЯ ПАНЕЛЬ: БИБЛИОТЕКА ПРОИЗВЕДЕНИЙ И РАЗГОВОРНИКОВ -->
            <div class="studio-panel">
                <div class="section-toolbar" style="margin-bottom:10px;">
                    <strong style="font-size:0.95rem;">📚 Тексты и Разговорники</strong>
                    <button type="button" id="add-new-work-btn" class="btn-primary" style="padding:6px 12px; font-size:0.8rem;">＋ Создать</button>
                </div>

                ${isDemo ? `
                    <div style="font-size:0.76rem; background:#eef2ff; color:#3730a3; padding:7px 10px; border-radius:8px; margin-bottom:10px;">
                        💡 Показаны демонстрационные образцы. Выполните SQL-скрипт <b>schema_supabase.sql</b> и нажмите «＋ Создать», чтобы вести собственный корпус текстов и разговорник!
                    </div>
                ` : ''}

                <div class="optional-fields-toggles" style="margin-top:0;">
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'all' ? 'active' : ''}" data-wtype="all">Все</button>
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'literature' ? 'active' : ''}" data-wtype="literature">Литература</button>
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'phrasebook' ? 'active' : ''}" data-wtype="phrasebook">Разговорник</button>
                    <button type="button" class="toggle-field-btn ${readerState.filterType === 'textbook' ? 'active' : ''}" data-wtype="textbook">Учебник</button>
                </div>

                <div style="display:flex; flex-direction:column; gap:8px;">
                    ${filteredWorks.map(w => `
                        <div class="dict-item ${String(w.id) === String(readerState.selectedWorkId) ? 'selected' : ''}" data-wid="${esc(w.id)}">
                            <div class="dict-item-top">
                                <strong>${esc(w.title)}</strong>
                                <span class="dict-lang-tag">${esc(w.original_lang_id || 'MULTI')}</span>
                            </div>
                            <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">
                                ${esc(w.author || '')} • ${w.work_type === 'phrasebook' ? 'Разговорник' : (w.work_type === 'textbook' ? 'Учебник' : 'Литература')}
                            </div>
                        </div>
                    `).join('') || '<div class="empty-notify">Нет материалов в этой рубрике.</div>'}
                </div>
            </div>

            <!-- ПРАВАЯ ПАНЕЛЬ: ПАРАЛЛЕЛЬНОЕ ЧТЕНИЕ И ПОСЛОВНЫЙ ТОКЕН-АНАЛИЗ -->
            <div>
                ${activeWork ? `
                    <div class="studio-panel" style="margin-bottom:14px;">
                        <div class="section-toolbar" style="margin-bottom:6px;">
                            <div>
                                <h2 style="font-size:1.12rem; font-weight:800;">${esc(activeWork.title)}</h2>
                                <div style="font-size:0.8rem; color:var(--text-muted);">Нажмите на любое слово-токен для проверки связи с вашим словарем концептов</div>
                            </div>
                            ${!String(activeWork.id).startsWith('demo_') ? `
                                <button type="button" id="add-parallel-unit-btn" class="btn-secondary">＋ Строка / Фраза</button>
                            ` : ''}
                        </div>
                    </div>

                    ${units.map(u => renderParallelUnitHTML(u)).join('') || '<div class="studio-panel empty-notify">В этом произведении пока нет строк. Добавьте первую строфу или фразу!</div>'}
                ` : '<div class="studio-panel empty-notify">Выберите текст или разговорник.</div>'}
            </div>
        </div>
    `;

    bindReaderEvents(container, activeWork);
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

function renderParallelUnitHTML(unit) {
    const esc = window.Utils.escapeHTML;
    const tokens = unit.tokens || [];

    const tokensHTML = tokens.length > 0 ? `
        <div class="tokens-strip">
            ${tokens.map(t => {
                const matches = window.DataStore.findConceptMatches(t.token_text, t.glosse, 1);
                const linkedConceptId = t.concept_id || (matches[0]?.score >= 85 ? matches[0].concept.id : '');
                return `
                    <button type="button" class="token-chip ${linkedConceptId ? 'linked' : ''}"
                            data-surface="${esc(t.token_text)}"
                            data-gloss="${esc(t.glosse)}"
                            data-transc="${esc(t.transcription || '')}"
                            data-lang="${esc(unit.lang_id || '')}"
                            data-cid="${esc(linkedConceptId)}">
                        <span class="token-surface">${esc(t.token_text)}</span>
                        <span class="token-gloss">${esc(t.glosse || t.transcription || '•')} ${linkedConceptId ? '🫧' : ''}</span>
                    </button>
                `;
            }).join('')}
        </div>
    ` : '';

    return `
        <div class="unit-stanza-card">
            <div class="unit-original-line">${esc(unit.text_raw)}</div>
            ${unit.transcription ? `<div class="unit-transc-line">[${esc(unit.transcription)}]</div>` : ''}
            ${tokensHTML}
            <div class="unit-translation-line">${esc(unit.translation)}</div>
        </div>
    `;
}

function bindReaderEvents(container, activeWork) {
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

    // Интерактивный клик по токену: открыть облако концепта или добавить слово в базу в 1 клик
    container.querySelectorAll('.token-chip').forEach(chip => {
        chip.onclick = () => {
            const cid = chip.dataset.cid;
            const surface = chip.dataset.surface;
            const gloss = chip.dataset.gloss;
            const lang = chip.dataset.lang;

            if (cid && window.APP_STATE.indexes?.conceptMap.has(cid)) {
                window.switchScreen('cards', { conceptId: cid });
            } else {
                window.UI.showModal({
                    title: `Токен «${surface}»`,
                    bodyHTML: `
                        <p style="font-size:0.9rem; margin-bottom:14px;">
                            Значение в тексте: <b>${window.Utils.escapeHTML(gloss || 'не указано')}</b>.<br>
                            Этого слова пока нет в вашем словаре концептов. Хотите добавить и связать его?
                        </p>
                        <button type="button" id="token-to-add-btn" class="btn-primary" style="width:100%;">＋ Добавить в базу концептов</button>
                    `,
                    onMount: (b, close) => {
                        b.querySelector('#token-to-add-btn').onclick = () => {
                            close();
                            window.switchScreen('add', { langId: lang });
                            setTimeout(() => {
                                const wInp = document.getElementById('input-word');
                                const tInp = document.getElementById('input-translation');
                                if (wInp) wInp.value = surface;
                                if (tInp) {
                                    tInp.value = gloss;
                                    tInp.dispatchEvent(new Event('input'));
                                }
                            }, 50);
                        };
                    }
                });
            }
        };
    });

    const addWorkBtn = document.getElementById('add-new-work-btn');
    if (addWorkBtn) {
        addWorkBtn.onclick = async () => {
            const langs = window.APP_STATE?.languages || [];
            const res = await window.UI.promptForm({
                title: 'Новый текст, диалог или урок',
                fields: [
                    { name: 'title', label: 'Название', placeholder: 'Например: Катулл V / Диалог в аэропорту', required: true },
                    {
                        name: 'work_type',
                        label: 'Формат материала',
                        type: 'select',
                        value: 'literature',
                        options: [
                            { value: 'literature', label: 'Параллельный литературный текст' },
                            { value: 'phrasebook', label: 'Универсальный разговорник' },
                            { value: 'textbook', label: 'Урок учебника' }
                        ]
                    },
                    {
                        name: 'original_lang_id',
                        label: 'Основной язык оригинала',
                        type: 'select',
                        value: langs[0]?.id || 'LA',
                        options: langs.length > 0
                            ? langs.map(l => ({ value: l.id, label: `${l.name} (${l.code})` }))
                            : [{ value: 'LA', label: 'LA' }]
                    },
                    { name: 'author', label: 'Автор / Источник', placeholder: 'Гомер, Басё, Раздел 1...' }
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
                    readerState.selectedWorkId = String(normWork.id);
                    renderReaderWorkspace(container);
                    window.UI.toast('Материал создан!', 'success');
                } catch (err) {
                    window.UI.toast(`Выполните schema_supabase.sql для активации таблиц корпуса (${err.message})`, 'error');
                }
            }
        };
    }

    const addUnitBtn = document.getElementById('add-parallel-unit-btn');
    if (addUnitBtn && activeWork) {
        addUnitBtn.onclick = async () => {
            const existingCount = getUnitsForWork(activeWork).length;
            const res = await window.UI.promptForm({
                title: `Добавить строку в «${activeWork.title}»`,
                fields: [
                    { name: 'text_raw', label: 'Текст в оригинале', placeholder: 'Оригинальная строка...', required: true },
                    { name: 'transcription', label: 'Транскрипция / чтение', placeholder: 'Опционально...' },
                    { name: 'translation', label: 'Литературный или базовый перевод', placeholder: 'Перевод строки...', required: true },
                    { name: 'tokens_raw', label: 'Пословный разбор (формат: слово=перевод; слово2=перевод2)', placeholder: 'aqua=вода; pura=чистая' }
                ],
                submitLabel: 'Добавить строку'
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
                            if (tData) {
                                window.APP_STATE.unit_tokens.push(...tData.map(window.Normalizer.token));
                            }
                        }
                    }

                    window.LocalCache.saveSnapshot(window.APP_STATE);
                    renderReaderWorkspace(container);
                    window.UI.toast('Параллельная строка добавлена!', 'success');
                } catch (err) {
                    window.UI.toast(`Ошибка сохранения строки: ${err.message}`, 'error');
                }
            }
        };
    }
}

window.initReader = initReader;
