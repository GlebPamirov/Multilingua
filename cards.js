/**
 * CARDS.JS — Интерактивные облака концептов (FluidConceptCloud).
 * - В облака попадают ТОЛЬКО элементарные слова (entry_type === 'word')
 * - Единая компактная панель навигации (стрелки + селект концепта без папок, счетчиков и #номеров)
 * - Редактирование любого слова и примера по карандашику ✎ с автосохранением при закрытии
 * - Поддержка 2D-группировок египетских иероглифов прямо на HTML5 Canvas
 */

let cardsScreenState = {
    conceptsList: [],
    currentIndex: 0,
    activeCloud: null
};

function initCards(container, params = {}) {
    const idx = window.APP_STATE?.indexes;
    if (!idx || idx.wordsByConcept.size === 0) {
        container.innerHTML = `<div class="empty-notify">В базе пока нет слов.</div>`;
        return;
    }

    buildConceptsFeed();

    if (params.conceptId) {
        const foundIdx = cardsScreenState.conceptsList.findIndex(c => c.concept.id === params.conceptId);
        if (foundIdx !== -1) cardsScreenState.currentIndex = foundIdx;
    }

    if (cardsScreenState.currentIndex >= cardsScreenState.conceptsList.length) {
        cardsScreenState.currentIndex = 0;
    }

    renderCardsShell(container);
    mountActiveConceptCard();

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
        // В облака берем строго элементарные слова
        const onlyElementaryWords = words.filter(w => (w.entry_type || 'word') === 'word');
        if (!concept || onlyElementaryWords.length === 0) return;

        all.push({
            concept,
            words: onlyElementaryWords,
            examples: idx.examplesByConcept.get(conceptId) || []
        });
    });

    all.sort((a, b) => (b.words.length - a.words.length) || a.concept.anchor_gloss.localeCompare(b.concept.anchor_gloss));
    cardsScreenState.conceptsList = all;
}

function renderCardsShell(container) {
    const esc = window.Utils.escapeHTML;

    const optionsHTML = cardsScreenState.conceptsList.map((item, i) => {
        const disamb = item.concept.disambiguation ? ` (${item.concept.disambiguation})` : '';
        return `<option value="${i}" ${i === cardsScreenState.currentIndex ? 'selected' : ''}>${esc(item.concept.anchor_gloss + disamb)}</option>`;
    }).join('');

    container.innerHTML = `
        <div class="carousel-root-container">
            <!-- Единая объединенная панель навигации -->
            <div class="carousel-unified-bar">
                <button type="button" class="nav-arrow-btn" id="carousel-prev-btn" title="Предыдущий концепт">←</button>
                <select id="cards-quick-jump-select" class="carousel-concept-select" title="Выбрать концепт">
                    ${optionsHTML || '<option value="">Пусто</option>'}
                </select>
                <button type="button" class="nav-arrow-btn" id="carousel-next-btn" title="Следующий концепт">→</button>
            </div>

            <div id="fluid-cloud-stage" class="cloud-wrapper" title="Двойной клик по слову — карточка, примеры и редактирование"></div>

            <div class="translations-bottom-panel" style="width:100%;">
                <div style="display:flex; justify-content:flex-end; align-items:center;">
                    <button type="button" id="merge-concept-trigger-btn" class="back-link-btn" style="font-size:0.74rem;" title="Слить это облако с другим концептом">Объединить...</button>
                </div>
                <div id="translations-list-target" style="display:flex; flex-direction:column; gap:6px; max-height:230px; overflow-y:auto;"></div>
            </div>
        </div>
    `;

    const prevBtn = document.getElementById('carousel-prev-btn');
    const nextBtn = document.getElementById('carousel-next-btn');
    const jumpSel = document.getElementById('cards-quick-jump-select');
    const mergeBtn = document.getElementById('merge-concept-trigger-btn');

    prevBtn.onclick = () => {
        if (!cardsScreenState.conceptsList.length) return;
        cardsScreenState.currentIndex = (cardsScreenState.currentIndex - 1 + cardsScreenState.conceptsList.length) % cardsScreenState.conceptsList.length;
        jumpSel.value = String(cardsScreenState.currentIndex);
        mountActiveConceptCard();
    };

    nextBtn.onclick = () => {
        if (!cardsScreenState.conceptsList.length) return;
        cardsScreenState.currentIndex = (cardsScreenState.currentIndex + 1) % cardsScreenState.conceptsList.length;
        jumpSel.value = String(cardsScreenState.currentIndex);
        mountActiveConceptCard();
    };

    jumpSel.onchange = () => {
        cardsScreenState.currentIndex = Number(jumpSel.value) || 0;
        mountActiveConceptCard();
    };

    mergeBtn.onclick = () => openMergeConceptDialog();
}

function mountActiveConceptCard() {
    if (cardsScreenState.activeCloud) {
        cardsScreenState.activeCloud.destroy();
        cardsScreenState.activeCloud = null;
    }

    const stage = document.getElementById('fluid-cloud-stage');
    const transTarget = document.getElementById('translations-list-target');
    if (!stage) return;

    if (cardsScreenState.conceptsList.length === 0) {
        stage.innerHTML = `<div class="empty-notify">Нет слов для отображения.</div>`;
        if (transTarget) transTarget.innerHTML = '';
        return;
    }

    const bundle = cardsScreenState.conceptsList[cardsScreenState.currentIndex];

    cardsScreenState.activeCloud = new FluidConceptCloud({
        container: stage,
        translationsContainer: transTarget,
        concept: bundle.concept,
        words: bundle.words,
        examples: bundle.examples,
        onDataChanged: () => {
            const cid = bundle.concept.id;
            initCards(document.getElementById('main-container'), { conceptId: cid });
        }
    });
}

async function openMergeConceptDialog() {
    const current = cardsScreenState.conceptsList[cardsScreenState.currentIndex];
    if (!current) return;

    const options = Array.from(window.APP_STATE.indexes.conceptMap.values())
        .filter(c => c.id !== current.concept.id && (window.APP_STATE.indexes.wordsByConcept.get(c.id) || []).length > 0)
        .map(c => ({ value: c.id, label: c.anchor_gloss }));

    if (options.length === 0) {
        window.UI.toast('Нет других концептов для объединения', 'info');
        return;
    }

    const res = await window.UI.promptForm({
        title: `Объединить «${current.concept.anchor_gloss}»`,
        fields: [{ name: 'targetId', label: 'Целевой концепт', type: 'select', options, value: options[0].value }],
        submitLabel: 'Объединить'
    });

    if (res && res.targetId) {
        try {
            const { error } = await window.supabaseClient.rpc('merge_concepts', {
                p_source_concept_id: current.concept.id,
                p_target_concept_id: res.targetId
            });
            if (error) {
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
            window.UI.toast('Объединено', 'success');
            window.switchScreen('cards', { conceptId: res.targetId });
        } catch (err) {
            window.UI.toast(`Ошибка: ${err.message}`, 'error');
        }
    }
}

class FluidConceptCloud {
    constructor({ container, translationsContainer, concept, words, examples, onDataChanged = null }) {
        this.container = container;
        this.translationsContainer = translationsContainer;
        this.concept = concept;
        this.words = words || [];
        this.examples = examples || [];
        this.onDataChanged = onDataChanged;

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
            const radius = isCenter ? 0 : 84 + (index % 3) * 14;

            const langObj = langMap ? langMap.get(item.lang_id) : null;
            const isEgy = item.lang_id === 'EGY' || /[\u{13000}-\u{1342F}]/u.test(item.word);
            const isGlyph = isEgy || (langObj && langObj.isGlyph) || (item.word.length <= 3 && !/^[a-zA-Zа-яА-ЯёЁ0-9\s-]+$/.test(item.word));

            const defaultEgyFont = isEgy ? "'Noto Sans Egyptian Hieroglyphs', " : '';
            const customFont = langObj?.font ? `${langObj.font}, ` : defaultEgyFont;

            const node = {
                _wordRef: item,
                ...item,
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius,
                vx: 0,
                vy: 0,
                isEgy,
                isGlyph,
                fontStack: `${customFont}-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
                targetSize: isCenter ? (isEgy ? 56 : (isGlyph ? 48 : 32)) : (isEgy ? 30 : (isGlyph ? 23 : 16)),
                currentSize: isCenter ? (isEgy ? 56 : (isGlyph ? 48 : 32)) : (isEgy ? 30 : (isGlyph ? 23 : 16)),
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
        while (pool.length < maxLines * 3) pool.push(...sentences);

        let idx = 0;
        let y = pad + fontSize;
        for (let l = 0; l < maxLines; l++) {
            let line = '';
            while (idx < pool.length) {
                const candidate = line ? `${line}  •  ${pool[idx]}` : pool[idx];
                if (this.ctx.measureText(candidate).width > this.width - pad * 2) {
                    if (!line) { line = candidate.slice(0, 48) + '…'; idx++; }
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
            <button type="button" class="cloud-add-lang-btn" title="Добавить слово на другом языке в этот концепт">＋ Язык</button>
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
                n.targetSize = n.isEgy ? 56 : (n.isGlyph ? 48 : 32);
                n.color = '#dc2626';
                this.centerNode = n;
            } else {
                n.targetSize = n.isEgy ? 30 : (n.isGlyph ? 23 : 16);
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
        const fmt = (s) => window.Utils.formatScriptHTML(s);

        const sorted = [...this.nodes].sort((a, b) => {
            if (a.lang_id === activeLangId) return -1;
            if (b.lang_id === activeLangId) return 1;
            return 0;
        });

        this.translationsContainer.innerHTML = sorted.map((item, idx) => `
            <div class="translation-card-item ${item.lang_id === activeLangId ? 'active-lang' : ''}" data-nidx="${idx}" title="Двойной клик — примеры и редактирование">
                <div style="min-width:0;">
                    <span style="font-weight:700; font-size:1.35rem; font-family:${esc(item.fontStack)};">${fmt(item.word)}</span>
                    ${item.transcription ? `<span style="font-size:0.8rem; color:var(--text-muted); margin-left:6px;">[${esc(item.transcription)}]</span>` : ''}
                    <span class="dict-lang-tag" style="margin-left:6px;">${esc(item.lang_id)}</span>
                </div>
                <div style="display:flex; align-items:center; gap:8px; flex-shrink:0;">
                    <span style="font-size:0.88rem; color:var(--text-muted); text-align:right;">${esc(item.translation || this.concept.anchor_gloss)}</span>
                    <button type="button" class="edit-pencil-btn row-edit-btn" data-nidx="${idx}" title="Редактировать слово">✎</button>
                </div>
            </div>
        `).join('');

        window.Utils.hydrateQuadrats(this.translationsContainer);

        this.translationsContainer.querySelectorAll('.translation-card-item').forEach(row => {
            const node = sorted[Number(row.dataset.nidx)];
            row.onclick = (e) => {
                if (e.target.closest('.row-edit-btn')) return;
                this.setCenterNode(node);
            };
            row.ondblclick = () => this.openNodeDetailModal(node);
        });

        this.translationsContainer.querySelectorAll('.row-edit-btn').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const node = sorted[Number(btn.dataset.nidx)];
                if (node && node._wordRef) {
                    window.UI.openUnitEditor({
                        kind: 'word',
                        item: node._wordRef,
                        onSaved: () => { if (this.onDataChanged) this.onDataChanged(); }
                    });
                }
            };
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
                const force = (dist - 94) * 0.0018;
                a.vx += (dx / dist) * force;
                a.vy += (dy / dist) * force;
            }

            for (let j = i + 1; j < this.nodes.length; j++) {
                const b = this.nodes[j];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                const minDist = (a.currentSize + b.currentSize) * 1.32;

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
            if (window.MultilinguaEgyQuad && window.MultilinguaEgyQuad.hasControls(n.word)) {
                window.MultilinguaEgyQuad.drawOnCanvas(
                    this.ctx, n.word, n.x, n.y, n.currentSize, n.fontStack, n.color
                );
            } else {
                this.ctx.font = `${n.isCenter ? '800' : '600'} ${n.currentSize.toFixed(1)}px ${n.fontStack}`;
                this.ctx.fillStyle = n.color;
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(n.word, n.x, n.y);
            }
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

    /**
     * Детальное окно слова при двойном клике в облаке:
     * имеет карандашик ✎ левее крестика ✕ для редактирования слова,
     * а также карандашик ✎ и двойной клик на каждом примере контекста!
     */
    openNodeDetailModal(node) {
        const esc = window.Utils.escapeHTML;
        const fmt = (s) => window.Utils.formatScriptHTML(s);
        const nodeExamples = this.examples.filter(e => !e.lang_id || e.lang_id === node.lang_id);
        const allEx = nodeExamples.length > 0 ? nodeExamples : this.examples;

        window.UI.showModal({
            title: `${node.lang_id} • ${this.concept.anchor_gloss}`,
            onEdit: () => {
                if (node._wordRef) {
                    window.UI.openUnitEditor({
                        kind: 'word',
                        item: node._wordRef,
                        onSaved: () => { if (this.onDataChanged) this.onDataChanged(); }
                    });
                }
            },
            editTooltip: 'Редактировать слово (автосохранение при закрытии)',
            bodyHTML: `
                <div style="margin-bottom:12px;">
                    <div style="font-size:2.1rem; font-weight:800; font-family:${esc(node.fontStack)};">${fmt(node.word)}</div>
                    ${node.transcription ? `<div style="color:var(--text-muted); font-family:monospace; margin-top:2px;">[${esc(node.transcription)}]</div>` : ''}
                    <div style="font-size:1.08rem; font-weight:500; color:var(--text-muted); margin-top:6px;">${esc(node.translation || this.concept.anchor_gloss)}</div>
                </div>
                ${node.association ? `<div style="background:#fef3c7; color:#92400e; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💡 ${esc(node.association)}</div>` : ''}
                ${node.comment ? `<div style="background:#f8fafc; padding:8px 10px; border-radius:8px; font-size:0.86rem; margin-bottom:8px;">💬 ${esc(node.comment)}</div>` : ''}
                ${allEx.length > 0 ? `
                    <div style="margin-top:12px;">
                        ${allEx.map((ex, idx) => `
                            <div class="modal-ex-row" data-exidx="${idx}" title="Двойной клик или карандаш — редактировать пример" style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; border-left:3px solid var(--primary-color); padding:6px 8px 6px 10px; background:var(--surface-subtle); border-radius:0 8px 8px 0; margin-bottom:8px; cursor:pointer;">
                                <div style="min-width:0;">
                                    <div style="font-weight:600; font-size:1.05rem;">${fmt(ex.example_text)}</div>
                                    ${ex.example_transcription ? `<div style="font-size:0.78rem; color:var(--text-muted);">[${esc(ex.example_transcription)}]</div>` : ''}
                                    ${ex.example_translation ? `<div style="font-size:0.84rem; color:var(--text-muted); margin-top:2px;">${esc(ex.example_translation)}</div>` : ''}
                                </div>
                                <button type="button" class="edit-pencil-btn edit-ex-trigger" data-exidx="${idx}" title="Редактировать пример">✎</button>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            `,
            onMount: (bodyEl) => {
                const openExEdit = (idx) => {
                    const targetEx = allEx[idx];
                    if (targetEx) {
                        window.UI.openUnitEditor({
                            kind: 'example',
                            item: targetEx,
                            onSaved: () => { if (this.onDataChanged) this.onDataChanged(); }
                        });
                    }
                };
                bodyEl.querySelectorAll('.edit-ex-trigger').forEach(b => {
                    b.onclick = (e) => { e.stopPropagation(); openExEdit(Number(b.dataset.exidx)); };
                });
                bodyEl.querySelectorAll('.modal-ex-row').forEach(r => {
                    r.ondblclick = () => openExEdit(Number(r.dataset.exidx));
                });
            }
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
                const halfW = Math.max(26, Array.from(n.word).length * n.currentSize * 0.35);
                return Math.abs(n.x - pos.x) < halfW && Math.abs(n.y - pos.y) < n.currentSize * 0.85;
            });

            if (hit) {
                const now = Date.now();
                if (now - this.lastClickTime < 320 && this.centerNode === hit) {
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

function mountMiniConceptCloud(stageEl, listEl, conceptId, onDataChanged = null) {
    const idx = window.APP_STATE?.indexes;
    if (!idx || !idx.conceptMap.has(conceptId)) return null;
    const onlyWords = (idx.wordsByConcept.get(conceptId) || []).filter(w => (w.entry_type || 'word') === 'word');
    if (onlyWords.length === 0) return null;

    return new FluidConceptCloud({
        container: stageEl,
        translationsContainer: listEl,
        concept: idx.conceptMap.get(conceptId),
        words: onlyWords,
        examples: idx.examplesByConcept.get(conceptId) || [],
        onDataChanged
    });
}

window.initCards = initCards;
window.FluidConceptCloud = FluidConceptCloud;
window.mountMiniConceptCloud = mountMiniConceptCloud;