/**
 * DASHBOARD.JS — Главная панель управления языками, папками и тренажер интервального
 * повторения (включая кросс-языковой режим «Мост между языками»).
 * Все счетчики вычисляются динамически за O(1) из индексов APP_STATE.
 */

let dashboardState = {
    currentView: 'languages', // 'languages' | 'folders' | 'words'
    selectedLangId: null,
    selectedFolderName: null
};

function initDashboard(container) {
    renderDashboard(container);
}

function renderDashboard(container) {
    if (dashboardState.currentView === 'languages') {
        renderLanguagesView(container);
    } else if (dashboardState.currentView === 'folders') {
        renderFoldersView(container);
    } else {
        renderWordsView(container);
    }
}

/**
 * 1. Сетка языков с динамической статистикой
 */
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
                    <button type="button" class="play-btn lang-play-btn" data-lang-id="${esc(lang.id)}">PLAY</button>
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
                <h2 class="screen-title">Ваши языки</h2>
                <div style="display:flex; gap:8px;">
                    <button type="button" id="cross-bridge-global-btn" class="btn-secondary">🌉 Мост между языками</button>
                    <button type="button" id="top-add-lang-btn" class="btn-primary" style="padding:8px 14px; font-size:0.84rem;">＋ Язык</button>
                </div>
            </div>

            <div class="studio-cards-grid">
                ${cardsHTML || '<div class="empty-notify">Список языков пуст. Нажмите «＋ Язык», чтобы создать первый язык вашей базы!</div>'}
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
            title: 'Добавить язык в систему',
            fields: [
                { name: 'name', label: 'Название языка', placeholder: 'Например: Аккадский, Китайский, Латынь...', required: true },
                { name: 'code', label: 'Короткий код (2–4 буквы)', placeholder: 'AKK, ZH, LA, EN...', required: true },
                { name: 'font', label: 'Кастомный шрифт CSS (опционально)', placeholder: 'Noto Sans Cuneiform, serif...' },
                {
                    name: 'isGlyph',
                    label: 'Тип письменности',
                    type: 'select',
                    value: 'false',
                    options: [
                        { value: 'false', label: 'Алфавитное / слоговое письмо' },
                        { value: 'true', label: 'Иероглифы / клинопись / глифы (крупный кегль в облаке)' }
                    ]
                }
            ],
            submitLabel: 'Создать язык'
        });

        if (res && res.name && res.code) {
            try {
                await window.DataStore.addLanguage({
                    name: res.name,
                    code: res.code,
                    font: res.font,
                    isGlyph: res.isGlyph === 'true'
                });
                window.UI.toast(`Язык ${res.name} (${res.code.toUpperCase()}) добавлен!`, 'success');
                renderDashboard(container);
            } catch (err) {
                window.UI.toast(`Ошибка создания языка: ${err.message}`, 'error');
            }
        }
    };

    document.getElementById('top-add-lang-btn').onclick = openAddLang;
    document.getElementById('fab-add-lang-btn').onclick = openAddLang;
    document.getElementById('cross-bridge-global-btn').onclick = () => startCrossLanguageBridgeSession();
}

/**
 * 2. Папки выбранного языка
 */
function renderFoldersView(container) {
    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE?.indexes;
    const langObj = idx?.langMap.get(dashboardState.selectedLangId);
    const langWords = idx?.wordsByLang.get(dashboardState.selectedLangId) || [];

    const folderMap = new Map();
    const now = Date.now();

    langWords.forEach(w => {
        const fName = w.folder || 'Общая';
        if (!folderMap.has(fName)) {
            folderMap.set(fName, { name: fName, total: 0, unlearned: 0, mastered: 0, review: 0 });
        }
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
                    <button type="button" id="back-to-langs-btn" class="back-link-btn">← Все языки</button>
                    <h2 class="screen-title">${esc(langObj ? langObj.name : dashboardState.selectedLangId)}</h2>
                </div>
                <button type="button" id="new-folder-modal-btn" class="btn-secondary">＋ Новая папка</button>
            </div>

            <div class="studio-cards-grid">
                ${cardsHTML || '<div class="empty-notify">В этом языке пока нет слов. Нажмите кнопку «＋», чтобы добавить первое слово!</div>'}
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
            title: 'Создать тематическую папку',
            fields: [{ name: 'folder', label: 'Название папки', placeholder: 'Базовая лексика, Поэзия, Диалоги...', required: true }],
            submitLabel: 'Открыть папку'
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

/**
 * 3. Список слов внутри выбранной папки
 */
function renderWordsView(container) {
    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE?.indexes;
    const langObj = idx?.langMap.get(dashboardState.selectedLangId);
    const allLangWords = idx?.wordsByLang.get(dashboardState.selectedLangId) || [];
    const folderWords = allLangWords.filter(w => (w.folder || 'Общая') === dashboardState.selectedFolderName);
    const fontRule = langObj?.font ? `style="font-family: ${esc(langObj.font)}, inherit;"` : '';

    const rowsHTML = folderWords.map((w, i) => {
        const linkedCount = (idx?.wordsByConcept.get(w.concept_id) || []).length;
        return `
            <div class="word-list-row" data-idx="${i}">
                <div>
                    <span class="word-cell-native" ${fontRule}>${esc(w.word)}</span>
                    ${w.transcription ? `<small style="color:var(--text-muted); margin-left:6px;">[${esc(w.transcription)}]</small>` : ''}
                    ${linkedCount > 1 ? `<span class="mini-word-pill" style="margin-left:6px;">🫧 ${linkedCount} яз.</span>` : ''}
                </div>
                <span class="word-cell-translation">${esc(w.translation)}</span>
            </div>
        `;
    }).join('');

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
                ${rowsHTML || '<div class="empty-notify" style="background:var(--surface-color);">В этой папке пока нет слов.</div>'}
            </div>

            <button type="button" id="fab-add-word-folder" class="fab-action-btn" title="Добавить слово в папку">＋</button>
        </div>
    `;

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

    container.querySelectorAll('.word-list-row').forEach(row => {
        row.onclick = () => {
            const wordObj = folderWords[Number(row.dataset.idx)];
            if (wordObj) openWordDetailModal(wordObj);
        };
    });
}

/**
 * Детальная карточка слова с прямым переходом в Облако концепта
 */
function openWordDetailModal(w) {
    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE?.indexes;
    const langObj = idx?.langMap.get(w.lang_id);
    const siblings = (idx?.wordsByConcept.get(w.concept_id) || []).filter(item => item !== w);
    const examples = idx?.examplesByConcept.get(w.concept_id) || [];

    window.UI.showModal({
        title: `${langObj ? langObj.name : w.lang_id} • 📁 ${w.folder || 'Общая'}`,
        bodyHTML: `
            <div style="font-size:1.9rem; font-weight:800; line-height:1.15;">${esc(w.word)}</div>
            ${w.transcription ? `<div style="color:var(--text-muted); font-family:monospace; margin-top:4px;">[${esc(w.transcription)}]</div>` : ''}
            <div style="font-size:1.2rem; font-weight:700; color:var(--primary-color); margin:10px 0;">${esc(w.translation || '—')}</div>

            ${siblings.length > 0 ? `
                <div style="margin-bottom:12px;">
                    <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:5px;">Связанные языки в этом концепте:</div>
                    <div class="candidate-pills">
                        ${siblings.map(s => `<span class="mini-word-pill"><b>${esc(s.lang_id)}</b> ${esc(s.word)}</span>`).join('')}
                    </div>
                </div>
            ` : ''}

            ${w.association ? `<div style="background:#fef3c7; color:#92400e; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💡 ${esc(w.association)}</div>` : ''}
            ${w.comment ? `<div style="background:#f8fafc; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💬 ${esc(w.comment)}</div>` : ''}
            ${w.source ? `<div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:8px;">📖 Источник: ${esc(w.source)}</div>` : ''}

            ${examples.length > 0 ? `
                <div style="margin-top:10px;">
                    <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Примеры контекста:</div>
                    ${examples.map(ex => `
                        <div style="background:var(--surface-subtle); padding:8px 10px; border-radius:8px; margin-bottom:6px; font-size:0.88rem;">
                            <strong>“${esc(ex.example_text)}”</strong>
                            ${ex.example_translation ? `<div style="color:var(--text-muted); font-size:0.82rem;">→ ${esc(ex.example_translation)}</div>` : ''}
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            <div style="display:flex; gap:8px; margin-top:16px; flex-wrap:wrap;">
                <button type="button" id="modal-jump-cloud-btn" class="btn-primary" style="flex:1;">🫧 Открыть в облаке</button>
                <button type="button" id="modal-add-sibling-btn" class="btn-secondary">＋ Добавить язык</button>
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
        }
    });
}

/**
 * Меню запуска тренировки PLAY + встроенный SRS-тренажер карточек
 */
function openPlaySessionModal(langId, folderName) {
    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE?.indexes;
    let pool = idx?.wordsByLang.get(langId) || [];
    if (folderName) pool = pool.filter(w => (w.folder || 'Общая') === folderName);

    const now = Date.now();
    const unlearned = pool.filter(w => !w.repetitions || w.repetitions === 0);
    const dueReview = pool.filter(w => w.next_review && new Date(w.next_review).getTime() <= now);
    const crossLinked = pool.filter(w => (idx?.wordsByConcept.get(w.concept_id) || []).length >= 2);

    window.UI.showModal({
        title: folderName ? `Тренировка: 📁 ${folderName}` : `Тренировка: ${langId}`,
        bodyHTML: `
            <div style="display:flex; flex-direction:column; gap:8px;">
                <button type="button" class="concept-candidate-btn" id="play-opt-learn" ${unlearned.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>1. Учить новые слова</strong></span>
                    <span class="dict-lang-tag">${unlearned.length}</span>
                </button>
                <button type="button" class="concept-candidate-btn" id="play-opt-review" ${dueReview.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>2. Повторить по расписанию (SRS)</strong></span>
                    <span class="dict-lang-tag">${dueReview.length}</span>
                </button>
                <button type="button" class="concept-candidate-btn" id="play-opt-bridge" ${crossLinked.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>3. 🌉 Мост между языками</strong><br><small style="color:var(--text-muted);">Вспомнить эквивалент на другом языке</small></span>
                    <span class="dict-lang-tag">${crossLinked.length}</span>
                </button>
                <button type="button" class="concept-candidate-btn" id="play-opt-all" ${pool.length === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                    <span><strong>4. Свободная тренировка по всем словам</strong></span>
                    <span class="dict-lang-tag">${pool.length}</span>
                </button>
                <button type="button" class="concept-candidate-btn" id="play-opt-add">
                    <span><strong>＋ Добавить новое слово</strong></span>
                </button>
            </div>
        `,
        onMount: (bodyEl, close) => {
            bodyEl.querySelector('#play-opt-learn').onclick = () => {
                if (unlearned.length) startFlashcardTrainer(unlearned.slice(0, 20), 'standard');
            };
            bodyEl.querySelector('#play-opt-review').onclick = () => {
                if (dueReview.length) startFlashcardTrainer(dueReview.slice(0, 25), 'standard');
            };
            bodyEl.querySelector('#play-opt-bridge').onclick = () => {
                if (crossLinked.length) startFlashcardTrainer(crossLinked.slice(0, 20), 'bridge');
            };
            bodyEl.querySelector('#play-opt-all').onclick = () => {
                if (pool.length) startFlashcardTrainer([...pool].sort(() => Math.random() - 0.5).slice(0, 20), 'standard');
            };
            bodyEl.querySelector('#play-opt-add').onclick = () => {
                close();
                window.switchScreen('add', { langId, folder: folderName });
            };
        }
    });
}

function startCrossLanguageBridgeSession() {
    const idx = window.APP_STATE?.indexes;
    const candidates = (window.APP_STATE?.words || []).filter(w => (idx?.wordsByConcept.get(w.concept_id) || []).length >= 2);
    if (candidates.length === 0) {
        window.UI.toast('Сначала свяжите хотя бы один концепт между 2+ языками!', 'info');
        return;
    }
    const shuffled = [...candidates].sort(() => Math.random() - 0.5).slice(0, 20);
    startFlashcardTrainer(shuffled, 'bridge');
}

function startFlashcardTrainer(queue, mode = 'standard') {
    let pos = 0;
    const esc = window.Utils.escapeHTML;
    const idx = window.APP_STATE.indexes;

    const renderStep = () => {
        if (pos >= queue.length) {
            window.UI.showModal({
                title: '🎉 Сессия завершена!',
                bodyHTML: `
                    <div style="text-align:center; padding:14px 0;">
                        <p style="font-size:1rem; margin-bottom:16px;">Вы успешно проработали карточек: <b>${queue.length}</b>.</p>
                        <button type="button" class="btn-primary" id="finish-srs-btn">Отлично</button>
                    </div>
                `,
                onMount: (b, close) => {
                    b.querySelector('#finish-srs-btn').onclick = () => {
                        close();
                        if (window.APP_STATE.activeScreen === 'dashboard') {
                            renderDashboard(document.getElementById('main-container'));
                        }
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

        const promptLabel = targetSibling
            ? `Переведите с [${item.lang_id}] на [${targetSibling.lang_id}]:`
            : `Вспомните значение [${item.lang_id}]:`;

        const answerMain = targetSibling
            ? `${targetSibling.word} ${targetSibling.transcription ? `[${targetSibling.transcription}]` : ''}`
            : (item.translation || idx.conceptMap.get(item.concept_id)?.anchor_gloss || '—');

        window.UI.showModal({
            title: `Карточка ${pos + 1} из ${queue.length}`,
            bodyHTML: `
                <div style="text-align:center; padding:12px 4px;">
                    <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:8px;">
                        ${esc(promptLabel)}
                    </div>
                    <div style="font-size:2.1rem; font-weight:800; margin-bottom:4px;">${esc(item.word)}</div>
                    ${item.transcription ? `<div style="color:var(--text-muted); font-family:monospace;">[${esc(item.transcription)}]</div>` : ''}

                    <div id="srs-answer-zone" class="hidden" style="margin-top:18px; padding-top:16px; border-top:1px dashed var(--border-color);">
                        <div style="font-size:1.45rem; font-weight:800; color:var(--primary-color);">${esc(answerMain)}</div>
                        ${targetSibling ? `<div style="font-size:0.85rem; color:var(--text-muted); margin-top:4px;">(${esc(item.translation)})</div>` : ''}
                        ${item.association ? `<div style="font-size:0.84rem; color:#b45309; margin-top:8px;">💡 ${esc(item.association)}</div>` : ''}

                        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:6px; margin-top:18px;">
                            <button type="button" class="btn-secondary srs-grade-btn" data-grade="0" style="border-color:#fca5a5; color:#dc2626;">Снова</button>
                            <button type="button" class="btn-secondary srs-grade-btn" data-grade="1">Трудно</button>
                            <button type="button" class="btn-secondary srs-grade-btn" data-grade="2" style="border-color:#93c5fd; color:#2563eb;">Хорошо</button>
                            <button type="button" class="btn-primary srs-grade-btn" data-grade="3" style="padding:9px 8px; font-size:0.84rem;">Легко</button>
                        </div>
                    </div>

                    <button type="button" id="srs-reveal-btn" class="btn-primary" style="width:100%; margin-top:20px;">Показать ответ</button>
                </div>
            `,
            onMount: (bodyEl) => {
                const revealBtn = bodyEl.querySelector('#srs-reveal-btn');
                const ansZone = bodyEl.querySelector('#srs-answer-zone');

                revealBtn.onclick = () => {
                    revealBtn.classList.add('hidden');
                    ansZone.classList.remove('hidden');
                };

                bodyEl.querySelectorAll('.srs-grade-btn').forEach(btn => {
                    btn.onclick = async () => {
                        const grade = Number(btn.dataset.grade);
                        await window.DataStore.recordWordReview(item, grade);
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
