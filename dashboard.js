/**
 * DASHBOARD.JS — Главная панель языков, папок, карточек слов и интервального повторения.
 * - Оригинальные иностранные слова в 1.5 раза крупнее, переводы всегда серым текстом
 * - Редактирование слова и примеров по карандашику ✎ левее крестика ✕ (с автосохранением при закрытии)
 */

let dashboardState = {
    currentView: 'languages',
    selectedLangId: null,
    selectedFolderName: null
};

function initDashboard(container) {
    renderDashboard(container);
}

function renderDashboard(container) {
    if (dashboardState.currentView === 'languages') renderLanguagesView(container);
    else if (dashboardState.currentView === 'folders') renderFoldersView(container);
    else renderWordsView(container);
}

function renderLanguagesView(container) {
    const esc = window.Utils.escapeHTML;
    const languages = window.APP_STATE?.languages || [];
    const statsMap = window.APP_STATE?.indexes?.langStats || new Map();

    const cardsHTML = languages.map(lang => {
        const st = statsMap.get(lang.id) || { total: 0, unlearned: 0, review: 0, progress: 0 };
        const fontRule = lang.font ? `style="font-family: ${esc(lang.font)}, inherit;"` : '';

        return `
            <div class="lang-card" data-lang-id="${esc(lang.id)}">
                <div class="lang-card-main">
                    <div class="select-card-trigger" data-lang-id="${esc(lang.id)}">
                        <div class="lang-card-name" ${fontRule}>
                            ${esc(lang.name)} <span class="lang-card-code">[${esc(lang.code)}]</span>
                        </div>
                        <div class="lang-card-meta">
                            Слов: <b>${st.total}</b> • Новых: <b>${st.unlearned}</b> • К повтору: <b>${st.review}</b>
                        </div>
                    </div>
                    <button type="button" class="play-btn lang-play-btn" data-lang-id="${esc(lang.id)}" title="Запустить тренировку">PLAY</button>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${st.progress}%"></div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div>
            <div class="section-toolbar">
                <h2 class="screen-title">Языки</h2>
                <div style="display:flex; gap:8px;">
                    <button type="button" id="cross-bridge-global-btn" class="btn-secondary" title="Кросс-языковая тренировка между связанными концептами">🌉 Мост</button>
                    <button type="button" id="top-add-lang-btn" class="btn-primary" style="padding:8px 14px; font-size:0.84rem;">＋ Язык</button>
                </div>
            </div>

            <div class="studio-cards-grid">
                ${cardsHTML || '<div class="empty-notify">Добавьте первый язык кнопкой «＋ Язык».</div>'}
            </div>

            <button type="button" id="fab-add-lang-btn" class="fab-action-btn" title="Добавить язык">＋</button>
        </div>
    `;

    container.querySelectorAll('.select-card-trigger').forEach(el => {
        el.onclick = () => {
            dashboardState.selectedLangId = el.dataset.langId;
            dashboardState.currentView = 'folders';
            renderDashboard(container);
        };
    });

    container.querySelectorAll('.lang-play-btn').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            openPlaySessionModal(btn.dataset.langId, null);
        };
    });

    const openAddLang = async () => {
        const res = await window.UI.promptForm({
            title: 'Новый язык',
            fields: [
                { name: 'name', label: 'Название', placeholder: 'Аккадский, Китайский, Латынь...', required: true },
                { name: 'code', label: 'Код (2–4 буквы)', placeholder: 'AKK, ZH, EGY, LA...', required: true },
                { name: 'font', label: 'CSS-шрифт (опционально)', placeholder: 'Noto Sans Cuneiform...' },
                {
                    name: 'isGlyph',
                    label: 'Тип письма',
                    type: 'select',
                    value: 'false',
                    options: [
                        { value: 'false', label: 'Алфавитное / слоговое' },
                        { value: 'true', label: 'Иероглифы / клинопись / глифы' }
                    ]
                }
            ],
            submitLabel: 'Создать'
        });

        if (res && res.name && res.code) {
            try {
                await window.DataStore.addLanguage({
                    name: res.name,
                    code: res.code,
                    font: res.font,
                    isGlyph: res.isGlyph === 'true'
                });
                window.UI.toast(`Добавлен: ${res.name}`, 'success');
                renderDashboard(container);
            } catch (err) {
                window.UI.toast(`Ошибка: ${err.message}`, 'error');
            }
        }
    };

    document.getElementById('top-add-lang-btn').onclick = openAddLang;
    document.getElementById('fab-add-lang-btn').onclick = openAddLang;
    document.getElementById('cross-bridge-global-btn').onclick = () => startCrossLanguageBridgeSession();
}

function renderFoldersView(container) {
    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE?.indexes;
    const langObj = idx?.langMap.get(dashboardState.selectedLangId);
    const langWords = idx?.wordsByLang.get(dashboardState.selectedLangId) || [];

    const folderMap = new Map();
    const now = Date.now();

    langWords.forEach(w => {
        const fName = w.folder || 'Общая';
        if (!folderMap.has(fName)) folderMap.set(fName, { name: fName, total: 0, unlearned: 0, mastered: 0, review: 0 });
        const f = folderMap.get(fName);
        f.total++;
        if (!w.repetitions) f.unlearned++;
        if (w.interval_step >= 4) f.mastered++;
        if (w.next_review && new Date(w.next_review).getTime() <= now) f.review++;
    });

    const cardsHTML = Array.from(folderMap.values()).map(f => {
        const progress = f.total > 0 ? Math.round((f.mastered / f.total) * 100) : 0;
        return `
            <div class="lang-card folder-card">
                <div class="lang-card-main">
                    <div class="select-card-trigger" data-folder="${esc(f.name)}">
                        <div class="lang-card-name">📁 ${esc(f.name)}</div>
                        <div class="lang-card-meta">Слов: <b>${f.total}</b> • Прогресс: <b>${progress}%</b></div>
                    </div>
                    <button type="button" class="play-btn folder-play-btn" data-folder="${esc(f.name)}">PLAY</button>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill" style="width: ${progress}%"></div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div>
            <div class="section-toolbar">
                <div>
                    <button type="button" id="back-to-langs-btn" class="back-link-btn">← Языки</button>
                    <h2 class="screen-title">${esc(langObj ? langObj.name : dashboardState.selectedLangId)}</h2>
                </div>
                <button type="button" id="new-folder-modal-btn" class="btn-secondary">＋ Папка</button>
            </div>

            <div class="studio-cards-grid">
                ${cardsHTML || '<div class="empty-notify">В этом языке пока нет слов.</div>'}
            </div>

            <button type="button" id="fab-add-word-lang" class="fab-action-btn" title="Добавить слово">＋</button>
        </div>
    `;

    document.getElementById('back-to-langs-btn').onclick = () => {
        dashboardState.currentView = 'languages';
        dashboardState.selectedLangId = null;
        renderDashboard(container);
    };

    container.querySelectorAll('.select-card-trigger').forEach(el => {
        el.onclick = () => {
            dashboardState.selectedFolderName = el.dataset.folder;
            dashboardState.currentView = 'words';
            renderDashboard(container);
        };
    });

    container.querySelectorAll('.folder-play-btn').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            openPlaySessionModal(dashboardState.selectedLangId, btn.dataset.folder);
        };
    });

    document.getElementById('new-folder-modal-btn').onclick = async () => {
        const res = await window.UI.promptForm({
            title: 'Новая папка',
            fields: [{ name: 'folder', label: 'Название', required: true }],
            submitLabel: 'Открыть'
        });
        if (res && res.folder) {
            dashboardState.selectedFolderName = res.folder;
            dashboardState.currentView = 'words';
            renderDashboard(container);
        }
    };

    document.getElementById('fab-add-word-lang').onclick = () => {
        window.switchScreen('add', { langId: dashboardState.selectedLangId });
    };
}

function renderWordsView(container) {
    const esc = window.Utils.escapeHTML;
    const fmt = (s) => window.Utils.formatScriptHTML(s);
    const idx = window.APP_STATE?.indexes;
    const langObj = idx?.langMap.get(dashboardState.selectedLangId);
    const allLangWords = idx?.wordsByLang.get(dashboardState.selectedLangId) || [];
    const folderWords = allLangWords.filter(w => (w.folder || 'Общая') === dashboardState.selectedFolderName);
    const fontRule = langObj?.font ? `style="font-family: ${esc(langObj.font)}, inherit;"` : '';

    const rowsHTML = folderWords.map((w, i) => `
        <div class="word-list-row" data-idx="${i}" title="Клик — карточка слова">
            <div style="min-width:0;">
                <span class="word-cell-native" ${fontRule}>${fmt(w.word)}</span>
                ${w.transcription ? `<small style="color:var(--text-muted); margin-left:8px;">[${esc(w.transcription)}]</small>` : ''}
            </div>
            <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                <span class="word-cell-translation">${esc(w.translation)}</span>
                <button type="button" class="edit-pencil-btn folder-word-edit" data-idx="${i}" title="Редактировать слово">✎</button>
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div>
            <div class="section-toolbar">
                <div>
                    <button type="button" id="back-to-folders-btn" class="back-link-btn">← Папки (${esc(langObj?.code || '')})</button>
                    <h2 class="screen-title">📁 ${esc(dashboardState.selectedFolderName)}</h2>
                </div>
                <button type="button" id="play-this-folder-btn" class="play-btn">PLAY (${folderWords.length})</button>
            </div>

            <div class="words-simplified-list">
                ${rowsHTML || '<div class="empty-notify" style="background:var(--surface-color);">Папка пуста.</div>'}
            </div>

            <button type="button" id="fab-add-word-folder" class="fab-action-btn" title="Добавить слово в папку">＋</button>
        </div>
    `;

    window.Utils.hydrateQuadrats(container);

    document.getElementById('back-to-folders-btn').onclick = () => {
        dashboardState.currentView = 'folders';
        dashboardState.selectedFolderName = null;
        renderDashboard(container);
    };

    document.getElementById('play-this-folder-btn').onclick = () => {
        openPlaySessionModal(dashboardState.selectedLangId, dashboardState.selectedFolderName);
    };

    document.getElementById('fab-add-word-folder').onclick = () => {
        window.switchScreen('add', {
            langId: dashboardState.selectedLangId,
            folder: dashboardState.selectedFolderName
        });
    };

    container.querySelectorAll('.folder-word-edit').forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            const wordObj = folderWords[Number(btn.dataset.idx)];
            if (wordObj) {
                window.UI.openUnitEditor({
                    kind: 'word',
                    item: wordObj,
                    onSaved: () => renderDashboard(container)
                });
            }
        };
    });

    container.querySelectorAll('.word-list-row').forEach(row => {
        row.onclick = (e) => {
            if (e.target.closest('.folder-word-edit')) return;
            const wordObj = folderWords[Number(row.dataset.idx)];
            if (wordObj) openWordDetailModal(wordObj, () => renderDashboard(container));
        };
    });
}

function openWordDetailModal(w, onRefresh = null) {
    const esc = window.Utils.escapeHTML;
    const fmt = (s) => window.Utils.formatScriptHTML(s);
    const idx = window.APP_STATE?.indexes;
    const langObj = idx?.langMap.get(w.lang_id);
    const siblings = (idx?.wordsByConcept.get(w.concept_id) || []).filter(item => item !== w);
    const examples = idx?.examplesByConcept.get(w.concept_id) || [];

    window.UI.showModal({
        title: `${langObj ? langObj.name : w.lang_id} • ${w.folder || 'Общая'}`,
        onEdit: () => {
            window.UI.openUnitEditor({
                kind: 'word',
                item: w,
                onSaved: () => { if (onRefresh) onRefresh(); }
            });
        },
        editTooltip: 'Редактировать слово (автосохранение при закрытии)',
        bodyHTML: `
            <div style="font-size:2.2rem; font-weight:800; line-height:1.2;">${fmt(w.word)}</div>
            ${w.transcription ? `<div style="color:var(--text-muted); font-family:monospace; margin-top:4px;">[${esc(w.transcription)}]</div>` : ''}
            <div style="font-size:1.12rem; font-weight:500; color:var(--text-muted); margin:10px 0;">${esc(w.translation || '—')}</div>

            ${siblings.length > 0 ? `
                <div style="margin-bottom:12px;">
                    <div class="candidate-pills">
                        ${siblings.map(s => `<span class="mini-word-pill"><b>${esc(s.lang_id)}</b> ${fmt(s.word)}</span>`).join('')}
                    </div>
                </div>
            ` : ''}

            ${w.association ? `<div style="background:#fef3c7; color:#92400e; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💡 ${esc(w.association)}</div>` : ''}
            ${w.comment ? `<div style="background:#f8fafc; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💬 ${esc(w.comment)}</div>` : ''}
            ${w.source ? `<div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:8px;">📖 ${esc(w.source)}</div>` : ''}

            ${examples.length > 0 ? `
                <div style="margin-top:10px;">
                    ${examples.map((ex, i) => `
                        <div class="dash-ex-item" data-exidx="${i}" title="Двойной клик — редактировать пример" style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; background:var(--surface-subtle); padding:8px 10px; border-radius:8px; margin-bottom:6px; font-size:0.92rem; cursor:pointer;">
                            <div>
                                <strong>${fmt(ex.example_text)}</strong>
                                ${ex.example_translation ? `<div style="color:var(--text-muted); font-size:0.82rem;">${esc(ex.example_translation)}</div>` : ''}
                            </div>
                            <button type="button" class="edit-pencil-btn dash-ex-edit" data-exidx="${i}" title="Редактировать пример">✎</button>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            <div style="display:flex; gap:8px; margin-top:14px; flex-wrap:wrap;">
                <button type="button" id="modal-jump-cloud-btn" class="btn-primary" style="flex:1;">🫧 В облако</button>
                <button type="button" id="modal-add-sibling-btn" class="btn-secondary">＋ Язык</button>
            </div>
        `,
        onMount: (bodyEl, close) => {
            bodyEl.querySelector('#modal-jump-cloud-btn').onclick = () => {
                close();
                window.switchScreen('cards', { conceptId: w.concept_id });
            };
            bodyEl.querySelector('#modal-add-sibling-btn').onclick = () => {
                close();
                window.switchScreen('add', { conceptId: w.concept_id, folder: w.folder });
            };
            const editEx = (idxNum) => {
                const exObj = examples[idxNum];
                if (exObj) {
                    window.UI.openUnitEditor({
                        kind: 'example',
                        item: exObj,
                        onSaved: () => { if (onRefresh) onRefresh(); }
                    });
                }
            };
            bodyEl.querySelectorAll('.dash-ex-edit').forEach(b => {
                b.onclick = (e) => { e.stopPropagation(); editEx(Number(b.dataset.exidx)); };
            });
            bodyEl.querySelectorAll('.dash-ex-item').forEach(r => {
                r.ondblclick = () => editEx(Number(r.dataset.exidx));
            });
        }
    });
}

function openPlaySessionModal(langId, folderName) {
    const idx = window.APP_STATE?.indexes;
    let pool = idx?.wordsByLang.get(langId) || [];
    if (folderName) pool = pool.filter(w => (w.folder || 'Общая') === folderName);

    const now = Date.now();
    const unlearned = pool.filter(w => !w.repetitions || w.repetitions === 0);
    const dueReview = pool.filter(w => w.next_review && new Date(w.next_review).getTime() <= now);
    const crossLinked = pool.filter(w => (idx?.wordsByConcept.get(w.concept_id) || []).length >= 2);

    window.UI.showModal({
        title: folderName ? `📁 ${folderName}` : `${langId}`,
        bodyHTML: `
            <div style="display:flex; flex-direction:column; gap:8px;">
                <button type="button" class="concept-candidate-btn" id="play-opt-learn" ${unlearned.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>Учить новые слова</strong></span>
                    <span class="dict-lang-tag">${unlearned.length}</span>
                </button>
                <button type="button" class="concept-candidate-btn" id="play-opt-review" ${dueReview.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>Повторить (SRS)</strong></span>
                    <span class="dict-lang-tag">${dueReview.length}</span>
                </button>
                <button type="button" class="concept-candidate-btn" id="play-opt-bridge" ${crossLinked.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>🌉 Мост между языками</strong></span>
                    <span class="dict-lang-tag">${crossLinked.length}</span>
                </button>
                <button type="button" class="concept-candidate-btn" id="play-opt-all" ${pool.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>Все слова</strong></span>
                    <span class="dict-lang-tag">${pool.length}</span>
                </button>
            </div>
        `,
        onMount: (bodyEl) => {
            bodyEl.querySelector('#play-opt-learn').onclick = () => { if (unlearned.length) startFlashcardTrainer(unlearned.slice(0, 20), 'standard'); };
            bodyEl.querySelector('#play-opt-review').onclick = () => { if (dueReview.length) startFlashcardTrainer(dueReview.slice(0, 25), 'standard'); };
            bodyEl.querySelector('#play-opt-bridge').onclick = () => { if (crossLinked.length) startFlashcardTrainer(crossLinked.slice(0, 20), 'bridge'); };
            bodyEl.querySelector('#play-opt-all').onclick = () => { if (pool.length) startFlashcardTrainer([...pool].sort(() => Math.random() - 0.5).slice(0, 20), 'standard'); };
        }
    });
}

function startCrossLanguageBridgeSession() {
    const idx = window.APP_STATE?.indexes;
    const candidates = (idx?.elementaryWordsList || []).filter(w => (idx?.wordsByConcept.get(w.concept_id) || []).length >= 2);
    if (candidates.length === 0) {
        window.UI.toast('Нет связанных концептов (2+ языка)', 'info');
        return;
    }
    startFlashcardTrainer([...candidates].sort(() => Math.random() - 0.5).slice(0, 20), 'bridge');
}

function startFlashcardTrainer(queue, mode = 'standard') {
    let pos = 0;
    const esc = window.Utils.escapeHTML;
    const fmt = (s) => window.Utils.formatScriptHTML(s);
    const idx = window.APP_STATE.indexes;

    const renderStep = () => {
        if (pos >= queue.length) {
            window.UI.showModal({
                title: 'Готово',
                bodyHTML: `
                    <div style="text-align:center; padding:14px 0;">
                        <p style="font-size:1rem; margin-bottom:16px;">Пройдено карточек: <b>${queue.length}</b></p>
                        <button type="button" class="btn-primary" id="finish-srs-btn">Закрыть</button>
                    </div>
                `,
                onMount: (b, close) => {
                    b.querySelector('#finish-srs-btn').onclick = () => {
                        close();
                        if (window.APP_STATE.activeScreen === 'dashboard') renderDashboard(document.getElementById('main-container'));
                    };
                }
            });
            return;
        }

        const item = queue[pos];
        const siblings = (idx.wordsByConcept.get(item.concept_id) || []).filter(w => w !== item);
        const targetSibling = mode === 'bridge' && siblings.length > 0
            ? siblings[Math.floor(Math.random() * siblings.length)]
            : null;

        const promptLabel = targetSibling ? `${item.lang_id} → ${targetSibling.lang_id}` : item.lang_id;
        const answerMain = targetSibling
            ? `${fmt(targetSibling.word)} ${targetSibling.transcription ? `[${esc(targetSibling.transcription)}]` : ''}`
            : esc(item.translation || idx.conceptMap.get(item.concept_id)?.anchor_gloss || '—');

        window.UI.showModal({
            title: `${pos + 1} / ${queue.length}`,
            bodyHTML: `
                <div style="text-align:center; padding:12px 4px;">
                    <div style="font-size:0.76rem; font-weight:700; color:var(--text-muted); margin-bottom:8px;">${esc(promptLabel)}</div>
                    <div style="font-size:2.3rem; font-weight:800; margin-bottom:4px;">${fmt(item.word)}</div>
                    ${item.transcription ? `<div style="color:var(--text-muted); font-family:monospace;">[${esc(item.transcription)}]</div>` : ''}

                    <div id="srs-answer-zone" class="hidden" style="margin-top:18px; padding-top:16px; border-top:1px dashed var(--border-color);">
                        <div style="font-size:1.5rem; font-weight:700; color:var(--text-color);">${answerMain}</div>
                        ${targetSibling ? `<div style="font-size:0.86rem; color:var(--text-muted); margin-top:4px;">${esc(item.translation)}</div>` : ''}

                        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; margin-top:18px;">
                            <button type="button" class="btn-secondary srs-grade-btn" data-grade="0" style="color:#dc2626;">Снова</button>
                            <button type="button" class="btn-secondary srs-grade-btn" data-grade="1">Трудно</button>
                            <button type="button" class="btn-secondary srs-grade-btn" data-grade="2">Хорошо</button>
                            <button type="button" class="btn-primary srs-grade-btn" data-grade="3" style="padding:9px 8px; font-size:0.82rem;">Легко</button>
                        </div>
                    </div>

                    <button type="button" id="srs-reveal-btn" class="btn-primary" style="width:100%; margin-top:20px;">Ответ</button>
                </div>
            `,
            onMount: (bodyEl) => {
                const revealBtn = bodyEl.querySelector('#srs-reveal-btn');
                const ansZone = bodyEl.querySelector('#srs-answer-zone');
                revealBtn.onclick = () => { revealBtn.classList.add('hidden'); ansZone.classList.remove('hidden'); };
                bodyEl.querySelectorAll('.srs-grade-btn').forEach(btn => {
                    btn.onclick = async () => {
                        await window.DataStore.recordWordReview(item, Number(btn.dataset.grade));
                        pos++;
                        renderStep();
                    };
                });
            }
        });
    };

    renderStep();
}

window.initDashboard = initDashboard;
window.renderDashboard = renderDashboard;
window.dashboardState = dashboardState;