/**
 * CARDS.JS — Оптимизированные интерактивные облака концептов (FluidConceptCloud).
 * - Нулевая утечка памяти и CPU: полный destroy() и спящий режим физики (Sleep Mode)
 * - Аутентичные шрифты древних/иероглифических языков на Canvas
 * - Фоновая матрица контекстных предложений из базы примеров
 * - Быстрое добавление нового языка прямо внутрь открытого концепта
 */

let cardsScreenState = {
    conceptsList: [],
    currentIndex: 0,
    activeCloud: null,
    onlyMultiLang: false
};

function initCards(container, params = {}) {
    const idx = window.APP_STATE?.indexes;
    if (!idx || idx.wordsByConcept.size === 0) {
        container.innerHTML = `<div class="empty-notify">В базе пока нет концептов. Добавьте первые слова во вкладке «Ввод»!</div>`;
        return;
    }

    buildConceptsFeed();

    if (params.conceptId) {
        let foundIdx = cardsScreenState.conceptsList.findIndex(c => c.concept.id === params.conceptId);
        if (foundIdx === -1 && cardsScreenState.onlyMultiLang) {
            cardsScreenState.onlyMultiLang = false;
            buildConceptsFeed();
            foundIdx = cardsScreenState.conceptsList.findIndex(c => c.concept.id === params.conceptId);
        }
        if (foundIdx !== -1) cardsScreenState.currentIndex = foundIdx;
    }

    if (cardsScreenState.currentIndex >= cardsScreenState.conceptsList.length) {
        cardsScreenState.currentIndex = 0;
    }

    renderCardsShell(container);
    mountActiveConceptCard();

    // Гарантированная остановка физики и слушателей при уходе с экрана
    if (typeof window.registerScreenCleanup === 'function') {
        window.registerScreenCleanup(() => {
            if (cardsScreenState.activeCloud) {
                cardsScreenState.activeCloud.destroy();
                cardsScreenState.activeCloud = null;
            }
        });
    }
}

function buildConceptsFeed() {
    const idx = window.APP_STATE.indexes;
    const all = [];

    idx.wordsByConcept.forEach((words, conceptId) => {
        const concept = idx.conceptMap.get(conceptId);
        if (!concept || words.length === 0) return;
        if (cardsScreenState.onlyMultiLang && words.length < 2) return;
        all.push({
            concept,
            words,
            examples: idx.examplesByConcept.get(conceptId) || []
        });
    });

    // Сортируем: сначала богатые мультиязыковые облака, затем по алфавиту
    all.sort((a, b) => (b.words.length - a.words.length) || a.concept.anchor_gloss.localeCompare(b.concept.anchor_gloss));
    cardsScreenState.conceptsList = all;
}

function renderCardsShell(container) {
    const esc = window.Utils.escapeHTML;
    const optionsHTML = cardsScreenState.conceptsList.map((item, i) =>
        `<option value="${i}" ${i === cardsScreenState.currentIndex ? 'selected' : ''}>${esc(item.concept.anchor_gloss)} (${item.words.length} яз.)</option>`
    ).join('');

    container.innerHTML = `
        <div class="carousel-root-container">
            <div style="display:flex; justify-content:space-between; align-items:center; width:100%; gap:8px; flex-wrap:wrap;">
                <select id="cards-quick-jump-select" class="minimal-select" style="flex:1; min-width:180px;">
                    ${optionsHTML || '<option value="">Нет концептов</option>'}
                </select>
                <label style="font-size:0.78rem; font-weight:600; color:var(--text-muted); display:flex; align-items:center; gap:5px; cursor:pointer;">
                    <input type="checkbox" id="filter-multilang-only" ${cardsScreenState.onlyMultiLang ? 'checked' : ''}>
                    Только связки (2+ яз.)
                </label>
            </div>

            <div class="carousel-top-bar" style="width:100%;">
                <button type="button" class="nav-arrow-btn" id="carousel-prev-btn" title="Предыдущий концепт">←</button>
                <div style="text-align:center;">
                    <div id="active-concept-title" style="font-size:1rem; font-weight:800; color:var(--text-color);"></div>
                    <div id="active-concept-subtitle" style="font-size:0.74rem; color:var(--text-muted);"></div>
                </div>
                <button type="button" class="nav-arrow-btn" id="carousel-next-btn" title="Следующий концепт">→</button>
            </div>

            <div id="fluid-cloud-stage" class="cloud-wrapper"></div>

            <div class="translations-bottom-panel" style="width:100%;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-size:0.72rem; font-weight:800; color:var(--text-muted); text-transform:uppercase;">Связанные слова и переводы (двойной клик по узлу — примеры)</span>
                    <button type="button" id="merge-concept-trigger-btn" class="back-link-btn" style="font-size:0.74rem;">Объединить с другим...</button>
                </div>
                <div id="translations-list-target" style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;"></div>
            </div>
        </div>
    `;

    const prevBtn = document.getElementById('carousel-prev-btn');
    const nextBtn = document.getElementById('carousel-next-btn');
    const jumpSel = document.getElementById('cards-quick-jump-select');
    const multiChk = document.getElementById('filter-multilang-only');
    const mergeBtn = document.getElementById('merge-concept-trigger-btn');

    prevBtn.onclick = () => {
        if (cardsScreenState.conceptsList.length === 0) return;
        cardsScreenState.currentIndex = (cardsScreenState.currentIndex - 1 + cardsScreenState.conceptsList.length) % cardsScreenState.conceptsList.length;
        jumpSel.value = String(cardsScreenState.currentIndex);
        mountActiveConceptCard();
    };

    nextBtn.onclick = () => {
        if (cardsScreenState.conceptsList.length === 0) return;
        cardsScreenState.currentIndex = (cardsScreenState.currentIndex + 1) % cardsScreenState.conceptsList.length;
        jumpSel.value = String(cardsScreenState.currentIndex);
        mountActiveConceptCard();
    };

    jumpSel.onchange = () => {
        cardsScreenState.currentIndex = Number(jumpSel.value) || 0;
        mountActiveConceptCard();
    };

    multiChk.onchange = () => {
        cardsScreenState.onlyMultiLang = multiChk.checked;
        cardsScreenState.currentIndex = 0;
        initCards(container);
    };

    mergeBtn.onclick = () => openMergeConceptDialog();
}

function mountActiveConceptCard() {
    if (cardsScreenState.activeCloud) {
        cardsScreenState.activeCloud.destroy();
        cardsScreenState.activeCloud = null;
    }

    const stage = document.getElementById('fluid-cloud-stage');
    const titleEl = document.getElementById('active-concept-title');
    const subEl = document.getElementById('active-concept-subtitle');
    const transTarget = document.getElementById('translations-list-target');

    if (!stage) return;

    if (cardsScreenState.conceptsList.length === 0) {
        stage.innerHTML = `<div class="empty-notify">Нет концептов, объединяющих 2 и более языков. Снимите галочку фильтра или свяжите слова!</div>`;
        if (titleEl) titleEl.textContent = 'Пусто';
        if (subEl) subEl.textContent = '';
        if (transTarget) transTarget.innerHTML = '';
        return;
    }

    const bundle = cardsScreenState.conceptsList[cardsScreenState.currentIndex];
    const disamb = bundle.concept.disambiguation ? ` (${bundle.concept.disambiguation})` : '';
    if (titleEl) titleEl.textContent = `${bundle.concept.anchor_gloss}${disamb}`;
    if (subEl) subEl.textContent = `${bundle.words.length} яз. • Папка: ${bundle.concept.folder || 'Общая'} • #${cardsScreenState.currentIndex + 1}/${cardsScreenState.conceptsList.length}`;

    cardsScreenState.activeCloud = new FluidConceptCloud({
        container: stage,
        translationsContainer: transTarget,
        concept: bundle.concept,
        words: bundle.words,
        examples: bundle.examples
    });
}

/**
 * Диалог ручного слияния двух облаков концептов
 */
async function openMergeConceptDialog() {
    const current = cardsScreenState.conceptsList[cardsScreenState.currentIndex];
    if (!current) return;

    const options = Array.from(window.APP_STATE.indexes.conceptMap.values())
        .filter(c => c.id !== current.concept.id)
        .map(c => ({ value: c.id, label: `${c.anchor_gloss} (${(window.APP_STATE.indexes.wordsByConcept.get(c.id) || []).length} яз.)` }));

    if (options.length === 0) {
        window.UI.toast('Нет других концептов для объединения', 'info');
        return;
    }

    const res = await window.UI.promptForm({
        title: `Объединить «${current.concept.anchor_gloss}» с концептом:`,
        fields: [{ name: 'targetId', label: 'Целевой концепт (куда перенести все слова)', type: 'select', options, value: options[0].value }],
        submitLabel: 'Объединить облака'
    });

    if (res && res.targetId) {
        try {
            const { error } = await window.supabaseClient.rpc('merge_concepts', {
                p_source_concept_id: current.concept.id,
                p_target_concept_id: res.targetId
            });
            if (error) {
                // Fallback без RPC
                await window.supabaseClient.from('words').update({ concept_id: res.targetId }).eq('concept_id', current.concept.id);
                await window.supabaseClient.from('concepts').delete().eq('id', current.concept.id);
            }
            window.APP_STATE.words.forEach(w => {
                if (w.concept_id === current.concept.id) {
                    w.concept_id = res.targetId;
                    w.Concept_ID = res.targetId;
                }
            });
            window.APP_STATE.concepts = window.APP_STATE.concepts.filter(c => c.id !== current.concept.id);
            window.DataStore.rebuildIndexes();
            window.LocalCache.saveSnapshot(window.APP_STATE);
            window.UI.toast('Облака успешно объединены!', 'success');
            window.switchScreen('cards', { conceptId: res.targetId });
        } catch (err) {
            window.UI.toast(`Ошибка объединения: ${err.message}`, 'error');
        }
    }
}

/**
 * Класс интерактивного облака слов с засыпанием физики (Sleep Mode) и полной очисткой ресурсов
 */
class FluidConceptCloud {
    constructor({ container, translationsContainer, concept, words, examples }) {
        this.container = container;
        this.translationsContainer = translationsContainer;
        this.concept = concept;
        this.words = words || [];
        this.examples = examples || [];

        this.container.innerHTML = '';
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.container.appendChild(this.canvas);

        this.dpr = window.devicePixelRatio || 1;
        this.nodes = [];
        this.bgLines = [];
        this.centerNode = null;
        this.draggedNode = null;
        this.rafId = null;
        this.isSleeping = false;
        this.isDestroyed = false;
        this.lastClickTime = 0;

        this.initCanvasSize();
        this.initNodes();
        this.buildBackgroundMatrix();
        this.renderOverlayControls();
        this.renderTranslationsList(this.centerNode ? this.centerNode.lang_id : null);
        this.bindEvents();
        this.wake();
    }

    initCanvasSize() {
        const rect = this.container.getBoundingClientRect();
        this.width = rect.width || 340;
        this.height = rect.height || 320;
        this.canvas.width = this.width * this.dpr;
        this.canvas.height = this.height * this.dpr;
        this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    initNodes() {
        const cx = this.width / 2;
        const cy = this.height / 2;
        const langMap = window.APP_STATE?.indexes?.langMap;

        this.nodes = this.words.map((item, index) => {
            const isCenter = index === 0;
            const angle = (index / Math.max(1, this.words.length)) * Math.PI * 2;
            const radius = isCenter ? 0 : 82 + (index % 3) * 14;

            const langObj = langMap ? langMap.get(item.lang_id) : null;
            const isGlyph = (langObj && langObj.isGlyph) || (item.word.length <= 3 && !/^[a-zA-Zа-яА-ЯёЁ0-9\s-]+$/.test(item.word));
            const customFont = langObj?.font ? `${langObj.font}, ` : '';

            const node = {
                ...item,
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius,
                vx: 0,
                vy: 0,
                isGlyph,
                fontStack: `${customFont}-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
                targetSize: isCenter ? (isGlyph ? 48 : 32) : (isGlyph ? 23 : 16),
                currentSize: isCenter ? (isGlyph ? 48 : 32) : (isGlyph ? 23 : 16),
                isCenter,
                color: isCenter ? '#dc2626' : (isGlyph ? '#d97706' : '#2563eb')
            };

            if (isCenter) this.centerNode = node;
            return node;
        });
    }

    buildBackgroundMatrix() {
        this.bgLines = [];
        const sentences = this.examples.map(e => e.example_text).filter(Boolean);
        if (sentences.length === 0) return;

        const fontSize = 12;
        const lineHeight = 20;
        const pad = 12;
        const maxLines = Math.floor((this.height - pad * 2) / lineHeight);
        this.ctx.font = `400 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;

        const pool = [];
        while (pool.length < maxLines * 3) {
            pool.push(...sentences);
        }

        let idx = 0;
        let y = pad + fontSize;
        for (let l = 0; l < maxLines; l++) {
            let line = '';
            while (idx < pool.length) {
                const candidate = line ? `${line}  •  ${pool[idx]}` : pool[idx];
                if (this.ctx.measureText(candidate).width > this.width - pad * 2) {
                    if (!line) {
                        line = candidate.slice(0, 48) + '…';
                        idx++;
                    }
                    break;
                }
                line = candidate;
                idx++;
            }
            if (line) this.bgLines.push({ text: line, y });
            y += lineHeight;
        }
    }

    renderOverlayControls() {
        const esc = window.Utils.escapeHTML;
        const overlay = document.createElement('div');
        overlay.className = 'cloud-top-overlay';

        const uniqueLangs = [...new Set(this.nodes.map(n => n.lang_id))];
        overlay.innerHTML = `
            <button type="button" class="cloud-add-lang-btn" title="Добавить перевод на еще один язык в это облако">＋ Язык</button>
            <div class="lang-pills-bar">
                ${uniqueLangs.map((lid, idx) => `
                    <button type="button" class="cloud-lang-pill ${idx === 0 ? 'active' : ''}" data-lid="${esc(lid)}">${esc(lid)}</button>
                `).join('')}
            </div>
        `;

        overlay.querySelector('.cloud-add-lang-btn').onclick = () => {
            window.switchScreen('add', { conceptId: this.concept.id, folder: this.concept.folder });
        };

        overlay.querySelectorAll('.cloud-lang-pill').forEach(btn => {
            btn.onclick = () => this.setCenterByLang(btn.dataset.lid);
        });

        this.container.appendChild(overlay);
        this.overlayEl = overlay;
    }

    setCenterNode(targetNode) {
        if (!targetNode) return;
        this.nodes.forEach(n => {
            const isTarget = n === targetNode;
            n.isCenter = isTarget;
            if (isTarget) {
                n.targetSize = n.isGlyph ? 48 : 32;
                n.color = '#dc2626';
                this.centerNode = n;
            } else {
                n.targetSize = n.isGlyph ? 23 : 16;
                n.color = n.isGlyph ? '#d97706' : '#2563eb';
            }
        });

        if (this.overlayEl) {
            this.overlayEl.querySelectorAll('.cloud-lang-pill').forEach(p => {
                p.classList.toggle('active', p.dataset.lid === targetNode.lang_id);
            });
        }

        this.renderTranslationsList(targetNode.lang_id);
        this.wake();
    }

    setCenterByLang(langId) {
        const target = this.nodes.find(n => n.lang_id === langId);
        if (target) this.setCenterNode(target);
    }

    renderTranslationsList(activeLangId) {
        if (!this.translationsContainer) return;
        const esc = window.Utils.escapeHTML;

        const sorted = [...this.nodes].sort((a, b) => {
            if (a.lang_id === activeLangId) return -1;
            if (b.lang_id === activeLangId) return 1;
            return 0;
        });

        this.translationsContainer.innerHTML = sorted.map(item => `
            <div class="translation-card-item ${item.lang_id === activeLangId ? 'active-lang' : ''}" data-lid="${esc(item.lang_id)}">
                <div>
                    <span style="font-weight:800; font-size:0.95rem; font-family:${esc(item.fontStack)};">${esc(item.word)}</span>
                    ${item.transcription ? `<span style="font-size:0.78rem; color:var(--text-muted); margin-left:5px;">[${esc(item.transcription)}]</span>` : ''}
                    <span class="dict-lang-tag" style="margin-left:6px;">${esc(item.lang_id)}</span>
                </div>
                <div style="font-size:0.84rem; color:var(--text-muted); text-align:right;">${esc(item.translation || this.concept.anchor_gloss)}</div>
            </div>
        `).join('');

        this.translationsContainer.querySelectorAll('.translation-card-item').forEach(row => {
            row.onclick = () => this.setCenterByLang(row.dataset.lid);
        });
    }

    stepPhysics() {
        const cx = this.width / 2;
        const cy = this.height / 2;
        let maxMotion = 0;

        if (this.centerNode && this.centerNode !== this.draggedNode) {
            this.centerNode.vx += (cx - this.centerNode.x) * 0.035;
            this.centerNode.vy += (cy - this.centerNode.y) * 0.035;
        }

        for (let i = 0; i < this.nodes.length; i++) {
            const a = this.nodes[i];
            const sizeDiff = a.targetSize - a.currentSize;
            a.currentSize += sizeDiff * 0.12;
            maxMotion = Math.max(maxMotion, Math.abs(sizeDiff));

            if (!a.isCenter && a !== this.draggedNode && this.centerNode) {
                const dx = this.centerNode.x - a.x;
                const dy = this.centerNode.y - a.y;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                const force = (dist - 92) * 0.0018;
                a.vx += (dx / dist) * force;
                a.vy += (dy / dist) * force;
            }

            for (let j = i + 1; j < this.nodes.length; j++) {
                const b = this.nodes[j];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                const minDist = (a.currentSize + b.currentSize) * 1.35;

                if (dist < minDist) {
                    const repulse = (minDist - dist) * 0.015;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    if (a !== this.draggedNode) { a.vx -= nx * repulse; a.vy -= ny * repulse; }
                    if (b !== this.draggedNode) { b.vx += nx * repulse; b.vy += ny * repulse; }
                }
            }

            a.vx *= 0.76;
            a.vy *= 0.76;

            if (a !== this.draggedNode) {
                a.x = Math.max(28, Math.min(this.width - 28, a.x + a.vx));
                a.y = Math.max(46, Math.min(this.height - 24, a.y + a.vy));
                maxMotion = Math.max(maxMotion, Math.abs(a.vx), Math.abs(a.vy));
            } else {
                maxMotion = 1;
            }
        }

        return maxMotion;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        if (this.bgLines.length > 0) {
            this.ctx.font = '400 12px -apple-system, BlinkMacSystemFont, sans-serif';
            this.ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
            this.ctx.textAlign = 'left';
            this.ctx.textBaseline = 'alphabetic';
            this.bgLines.forEach(l => this.ctx.fillText(l.text, 12, l.y));
        }

        this.nodes.forEach(n => {
            this.ctx.font = `${n.isCenter ? '800' : '600'} ${n.currentSize.toFixed(1)}px ${n.fontStack}`;
            this.ctx.fillStyle = n.color;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(n.word, n.x, n.y);
        });
    }

    wake() {
        if (this.isDestroyed) return;
        if (!this.isSleeping && this.rafId) return;
        this.isSleeping = false;

        const loop = () => {
            if (this.isDestroyed) return;
            const motion = this.stepPhysics();
            this.draw();

            if (motion < 0.015 && !this.draggedNode) {
                this.isSleeping = true;
                this.rafId = null;
                return;
            }
            this.rafId = requestAnimationFrame(loop);
        };
        this.rafId = requestAnimationFrame(loop);
    }

    openNodeDetailModal(node) {
        const esc = window.Utils.escapeHTML;
        const nodeExamples = this.examples.filter(e => !e.lang_id || e.lang_id === node.lang_id);
        const allEx = nodeExamples.length > 0 ? nodeExamples : this.examples;

        window.UI.showModal({
            title: `${node.word} (${node.lang_id})`,
            bodyHTML: `
                <div style="margin-bottom:12px;">
                    ${node.transcription ? `<div style="color:var(--text-muted); font-family:monospace;">[${esc(node.transcription)}]</div>` : ''}
                    <div style="font-size:1.15rem; font-weight:700; color:var(--primary-color); margin-top:4px;">${esc(node.translation || this.concept.anchor_gloss)}</div>
                </div>
                ${node.association ? `<div style="background:#fef3c7; color:#92400e; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💡 ${esc(node.association)}</div>` : ''}
                ${node.comment ? `<div style="background:#f8fafc; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💬 ${esc(node.comment)}</div>` : ''}
                ${allEx.length > 0 ? `
                    <div style="margin-top:10px;">
                        <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Примеры в контексте:</div>
                        ${allEx.map(ex => `
                            <div style="border-left:3px solid var(--primary-color); padding-left:10px; margin-bottom:8px;">
                                <div style="font-weight:600; font-size:0.92rem;">${esc(ex.example_text)}</div>
                                ${ex.example_translation ? `<div style="font-size:0.82rem; color:var(--text-muted);">→ ${esc(ex.example_translation)}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : '<div style="font-size:0.82rem; color:var(--text-muted);">Контекстных примеров пока нет.</div>'}
            `
        });
    }

    bindEvents() {
        const getPos = (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const pt = e.touches && e.touches[0] ? e.touches[0] : e;
            return { x: pt.clientX - rect.left, y: pt.clientY - rect.top };
        };

        this._onStart = (e) => {
            const pos = getPos(e);
            const hit = this.nodes.find(n => {
                const halfW = Math.max(24, n.word.length * n.currentSize * 0.35);
                return Math.abs(n.x - pos.x) < halfW && Math.abs(n.y - pos.y) < n.currentSize * 0.85;
            });

            if (hit) {
                const now = Date.now();
                if (now - this.lastClickTime < 300 && this.centerNode === hit) {
                    this.openNodeDetailModal(hit);
                } else {
                    this.draggedNode = hit;
                    this.setCenterNode(hit);
                }
                this.lastClickTime = now;
            }
        };

        this._onMove = (e) => {
            if (!this.draggedNode) return;
            if (e.cancelable) e.preventDefault();
            const pos = getPos(e);
            this.draggedNode.x = pos.x;
            this.draggedNode.y = pos.y;
            this.wake();
        };

        this._onEnd = () => {
            if (this.draggedNode) {
                this.draggedNode = null;
                this.wake();
            }
        };

        this._onResize = () => {
            if (this.isDestroyed) return;
            this.initCanvasSize();
            this.buildBackgroundMatrix();
            this.wake();
        };

        this.canvas.addEventListener('mousedown', this._onStart);
        window.addEventListener('mousemove', this._onMove);
        window.addEventListener('mouseup', this._onEnd);

        this.canvas.addEventListener('touchstart', this._onStart, { passive: true });
        window.addEventListener('touchmove', this._onMove, { passive: false });
        window.addEventListener('touchend', this._onEnd);
        window.addEventListener('resize', this._onResize);
    }

    destroy() {
        this.isDestroyed = true;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        window.removeEventListener('mousemove', this._onMove);
        window.removeEventListener('mouseup', this._onEnd);
        window.removeEventListener('touchmove', this._onMove);
        window.removeEventListener('touchend', this._onEnd);
        window.removeEventListener('resize', this._onResize);
    }
}

/**
 * Встраивание мини-облака концепта в правую панель-инспектор на ПК (в Словаре)
 */
function mountMiniConceptCloud(stageEl, listEl, conceptId) {
    const idx = window.APP_STATE?.indexes;
    if (!idx || !idx.conceptMap.has(conceptId)) return null;
    return new FluidConceptCloud({
        container: stageEl,
        translationsContainer: listEl,
        concept: idx.conceptMap.get(conceptId),
        words: idx.wordsByConcept.get(conceptId) || [],
        examples: idx.examplesByConcept.get(conceptId) || []
    });
}

window.initCards = initCards;
window.FluidConceptCloud = FluidConceptCloud;
window.mountMiniConceptCloud = mountMiniConceptCloud;
