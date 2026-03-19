/* ============================================
   SPINNING WHEEL – App Logic
   ============================================ */

// ---- Brand Presets ----
const PRESETS = {
    vuse: {
        title: 'Drehe & Gewinne!',
        winnerMessage: 'Herzlichen Glückwunsch!',
        spinButtonText: 'DREHEN!',
        bgColor: '#0a0a1a',
        titleColor: '#ffffff',
        fontFamily: 'Montserrat',
        segmentFontSize: 16,
        segmentFontWeight: '700',
        segmentTextColor: '#ffffff',
        wheelBorderColor: '#00b4d8',
        wheelBorderWidth: 8,
        pointerColor: '#00b4d8',
        centerColor: '#0a0a1a',
        spinDuration: 5,
        showSegmentDividers: true,
        glowColor: '#00b4d8',
        showCenterLogo: true,
        logoSize: 70,
        segments: [
            { text: '10% Rabatt', color: '#0077b6' },
            { text: 'Gratis Pods', color: '#00b4d8' },
            { text: 'Nächstes Mal', color: '#023e8a' },
            { text: '20% Rabatt', color: '#0096c7' },
            { text: 'Überraschung', color: '#0077b6' },
            { text: 'Gratis Device', color: '#00b4d8' },
            { text: 'Nächstes Mal', color: '#023e8a' },
            { text: '15% Rabatt', color: '#0096c7' },
        ]
    },
    glo: {
        title: 'Drehe & Gewinne!',
        winnerMessage: 'Herzlichen Glückwunsch!',
        spinButtonText: 'DREHEN!',
        bgColor: '#1a0a0a',
        titleColor: '#ffffff',
        fontFamily: 'Montserrat',
        segmentFontSize: 16,
        segmentFontWeight: '700',
        segmentTextColor: '#ffffff',
        wheelBorderColor: '#ff6b00',
        wheelBorderWidth: 8,
        pointerColor: '#ff6b00',
        centerColor: '#1a0a0a',
        spinDuration: 5,
        showSegmentDividers: true,
        glowColor: '#ff6b00',
        showCenterLogo: true,
        logoSize: 70,
        segments: [
            { text: '10% Rabatt', color: '#cc5500' },
            { text: 'Gratis Sticks', color: '#ff6b00' },
            { text: 'Nächstes Mal', color: '#8b3a00' },
            { text: '20% Rabatt', color: '#e06000' },
            { text: 'Überraschung', color: '#cc5500' },
            { text: 'Gratis Device', color: '#ff6b00' },
            { text: 'Nächstes Mal', color: '#8b3a00' },
            { text: '15% Rabatt', color: '#e06000' },
        ]
    },
    custom: {
        title: 'Drehe das Glücksrad!',
        winnerMessage: 'Herzlichen Glückwunsch!',
        spinButtonText: 'DREHEN!',
        bgColor: '#0a0a1a',
        titleColor: '#ffffff',
        fontFamily: 'Inter',
        segmentFontSize: 16,
        segmentFontWeight: '600',
        segmentTextColor: '#ffffff',
        wheelBorderColor: '#ffd700',
        wheelBorderWidth: 8,
        pointerColor: '#ff0040',
        centerColor: '#1a1a2e',
        spinDuration: 5,
        showSegmentDividers: true,
        glowColor: '#ffd700',
        showCenterLogo: true,
        logoSize: 70,
        segments: [
            { text: 'Gewinn 1', color: '#e63946' },
            { text: 'Gewinn 2', color: '#457b9d' },
            { text: 'Gewinn 3', color: '#2a9d8f' },
            { text: 'Gewinn 4', color: '#e9c46a' },
            { text: 'Gewinn 5', color: '#f4a261' },
            { text: 'Gewinn 6', color: '#264653' },
        ]
    }
};

// ---- State ----
let state = {
    ...JSON.parse(JSON.stringify(PRESETS.vuse)),
    logoDataUrl: null,
    isSpinning: false,
    currentRotation: 0,
};

// ---- DOM Refs ----
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const canvas = $('#wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = $('#spinBtn');
const mainTitle = $('#mainTitle');
const sidebar = $('#sidebar');
const openSidebarBtn = $('#openSidebar');

// ---- Initialize ----
function init() {
    bindEvents();
    applyState();
    renderSegmentsList();
    drawWheel();
}

// ---- Bind Events ----
function bindEvents() {
    // Sidebar toggle
    let secretClickCount = 0;
    let secretClickTimer = null;

    $('#toggleSidebar').addEventListener('click', () => {
        sidebar.classList.add('collapsed');
        openSidebarBtn.classList.remove('hidden');
    });

    openSidebarBtn.addEventListener('click', () => {
        secretClickCount++;
        clearTimeout(secretClickTimer);
        secretClickTimer = setTimeout(() => { secretClickCount = 0; }, 2000);
        if (secretClickCount >= 5) {
            secretClickCount = 0;
            sidebar.classList.remove('collapsed');
            openSidebarBtn.classList.add('hidden');
        }
    });

    // Section toggles
    $$('.section-title').forEach(title => {
        title.addEventListener('click', () => {
            const targetId = title.getAttribute('data-toggle');
            const body = $(`#${targetId}`);
            title.classList.toggle('collapsed');
            body.classList.toggle('collapsed');
        });
    });

    // Preset buttons
    $$('.btn-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            const preset = btn.dataset.preset;
            $$('.btn-preset').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadPreset(preset);
        });
    });

    // General settings
    bindInput('wheelTitle', 'title', 'input');
    bindInput('winnerMessage', 'winnerMessage', 'input');
    bindInput('spinButtonText', 'spinButtonText', 'input');
    bindColorInput('bgColor', 'bgColor');
    bindColorInput('titleColor', 'titleColor');

    // Typography
    bindInput('fontFamily', 'fontFamily', 'change');
    bindRangeInput('segmentFontSize', 'segmentFontSize', 'px');
    bindInput('segmentFontWeight', 'segmentFontWeight', 'change');
    bindColorInput('segmentTextColor', 'segmentTextColor');

    // Wheel design
    bindColorInput('wheelBorderColor', 'wheelBorderColor');
    bindRangeInput('wheelBorderWidth', 'wheelBorderWidth', 'px');
    bindColorInput('pointerColor', 'pointerColor');
    bindColorInput('centerColor', 'centerColor');
    bindRangeInput('spinDuration', 'spinDuration', 's');
    bindCheckbox('showSegmentDividers', 'showSegmentDividers');
    bindColorInput('glowColor', 'glowColor');

    // Logo
    bindCheckbox('showCenterLogo', 'showCenterLogo');
    bindRangeInput('logoSize', 'logoSize', 'px');

    $('#logoUpload').addEventListener('change', handleLogoUpload);
    $('#removeLogo').addEventListener('click', removeLogo);

    // Segments
    $('#addSegment').addEventListener('click', addSegment);

    // Export/Import
    $('#exportConfig').addEventListener('click', exportConfig);
    $('#importConfig').addEventListener('change', importConfig);

    // Spin button
    spinBtn.addEventListener('click', spin);

    // Winner overlay
    $('#winnerClose').addEventListener('click', () => {
        $('#winnerOverlay').classList.add('hidden');
    });

    // Color text sync
    $$('.color-text').forEach(input => {
        input.addEventListener('change', (e) => {
            const colorId = e.target.dataset.for;
            const colorInput = $(`#${colorId}`);
            if (/^#[0-9a-fA-F]{6}$/.test(e.target.value)) {
                colorInput.value = e.target.value;
                colorInput.dispatchEvent(new Event('input'));
            }
        });
    });
}

function bindInput(elementId, stateKey, event) {
    $(`#${elementId}`).addEventListener(event, (e) => {
        state[stateKey] = e.target.value;
        applyState();
        drawWheel();
    });
}

function bindColorInput(elementId, stateKey) {
    $(`#${elementId}`).addEventListener('input', (e) => {
        state[stateKey] = e.target.value;
        const textInput = $(`.color-text[data-for="${elementId}"]`);
        if (textInput) textInput.value = e.target.value;
        applyState();
        drawWheel();
    });
}

function bindRangeInput(elementId, stateKey, unit) {
    $(`#${elementId}`).addEventListener('input', (e) => {
        state[stateKey] = parseFloat(e.target.value);
        $(`#${elementId}Value`).textContent = e.target.value + unit;
        applyState();
        drawWheel();
    });
}

function bindCheckbox(elementId, stateKey) {
    $(`#${elementId}`).addEventListener('change', (e) => {
        state[stateKey] = e.target.checked;
        applyState();
        drawWheel();
    });
}

// ---- Apply State to UI ----
function applyState() {
    // Background
    document.querySelector('.main-content').style.backgroundColor = state.bgColor;

    // Title
    mainTitle.textContent = state.title;
    mainTitle.style.color = state.titleColor;
    mainTitle.style.fontFamily = `'${state.fontFamily}', sans-serif`;

    // Spin button
    spinBtn.textContent = state.spinButtonText;
    spinBtn.style.background = `linear-gradient(135deg, ${state.centerColor}, ${adjustColor(state.centerColor, 20)})`;

    // Pointer
    $('#wheelPointer').style.borderTopColor = state.pointerColor;
    document.documentElement.style.setProperty('--pointer-color', state.pointerColor);

    // Glow
    const glowEl = $('#wheelGlow');
    glowEl.style.boxShadow = `0 0 60px 10px ${state.glowColor}44, 0 0 120px 20px ${state.glowColor}22`;

    // Update form values
    $('#wheelTitle').value = state.title;
    $('#winnerMessage').value = state.winnerMessage;
    $('#spinButtonText').value = state.spinButtonText;
    updateColorInput('bgColor', state.bgColor);
    updateColorInput('titleColor', state.titleColor);
    $('#fontFamily').value = state.fontFamily;
    $('#segmentFontSize').value = state.segmentFontSize;
    $(`#segmentFontSizeValue`).textContent = state.segmentFontSize + 'px';
    $('#segmentFontWeight').value = state.segmentFontWeight;
    updateColorInput('segmentTextColor', state.segmentTextColor);
    updateColorInput('wheelBorderColor', state.wheelBorderColor);
    $('#wheelBorderWidth').value = state.wheelBorderWidth;
    $(`#wheelBorderWidthValue`).textContent = state.wheelBorderWidth + 'px';
    updateColorInput('pointerColor', state.pointerColor);
    updateColorInput('centerColor', state.centerColor);
    $('#spinDuration').value = state.spinDuration;
    $(`#spinDurationValue`).textContent = state.spinDuration + 's';
    $('#showSegmentDividers').checked = state.showSegmentDividers;
    updateColorInput('glowColor', state.glowColor);
    $('#showCenterLogo').checked = state.showCenterLogo;
    $('#logoSize').value = state.logoSize;
    $(`#logoSizeValue`).textContent = state.logoSize + 'px';
}

function updateColorInput(id, value) {
    $(`#${id}`).value = value;
    const textInput = $(`.color-text[data-for="${id}"]`);
    if (textInput) textInput.value = value;
}

// ---- Draw Wheel ----
function drawWheel() {
    const segments = state.segments;
    if (!segments.length) return;

    const size = canvas.width;
    const center = size / 2;
    const radius = center - state.wheelBorderWidth - 4;
    const arc = (2 * Math.PI) / segments.length;

    ctx.clearRect(0, 0, size, size);

    // Draw border circle
    if (state.wheelBorderWidth > 0) {
        ctx.beginPath();
        ctx.arc(center, center, center - 2, 0, 2 * Math.PI);
        ctx.fillStyle = state.wheelBorderColor;
        ctx.fill();

        // Add decorative dots on border
        const dotCount = segments.length * 2;
        for (let i = 0; i < dotCount; i++) {
            const dotAngle = (2 * Math.PI / dotCount) * i;
            const dotRadius = center - state.wheelBorderWidth / 2;
            const dx = center + dotRadius * Math.cos(dotAngle);
            const dy = center + dotRadius * Math.sin(dotAngle);
            ctx.beginPath();
            ctx.arc(dx, dy, 3, 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fill();
        }
    }

    // Draw segments
    for (let i = 0; i < segments.length; i++) {
        const startAngle = arc * i - Math.PI / 2;
        const endAngle = startAngle + arc;

        // Segment fill
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, startAngle, endAngle);
        ctx.closePath();

        // Gradient for depth
        const grad = ctx.createRadialGradient(center, center, 0, center, center, radius);
        grad.addColorStop(0, adjustColor(segments[i].color, 30));
        grad.addColorStop(0.6, segments[i].color);
        grad.addColorStop(1, adjustColor(segments[i].color, -20));
        ctx.fillStyle = grad;
        ctx.fill();

        // Divider lines
        if (state.showSegmentDividers) {
            ctx.beginPath();
            ctx.moveTo(center, center);
            ctx.lineTo(
                center + radius * Math.cos(startAngle),
                center + radius * Math.sin(startAngle)
            );
            ctx.strokeStyle = 'rgba(255,255,255,0.15)';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Text
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(startAngle + arc / 2);
        ctx.fillStyle = state.segmentTextColor;
        ctx.font = `${state.segmentFontWeight} ${state.segmentFontSize}px '${state.fontFamily}', sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        // Text shadow
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        // Truncate text if needed
        const maxWidth = radius - 50;
        let text = segments[i].text;
        if (ctx.measureText(text).width > maxWidth) {
            while (ctx.measureText(text + '…').width > maxWidth && text.length > 0) {
                text = text.slice(0, -1);
            }
            text += '…';
        }
        ctx.fillText(text, radius - 20, 0);
        ctx.restore();
    }

    // Center circle
    const centerRadius = 48;
    ctx.beginPath();
    ctx.arc(center, center, centerRadius, 0, 2 * Math.PI);
    const centerGrad = ctx.createRadialGradient(center, center, 0, center, center, centerRadius);
    centerGrad.addColorStop(0, adjustColor(state.centerColor, 40));
    centerGrad.addColorStop(1, state.centerColor);
    ctx.fillStyle = centerGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Center logo
    if (state.showCenterLogo && state.logoDataUrl && logoImage && logoImage.complete) {
        const logoS = state.logoSize * 0.6;
        const aspect = logoImage.naturalWidth / logoImage.naturalHeight;
        let drawW, drawH;
        if (aspect > 1) {
            drawW = logoS;
            drawH = logoS / aspect;
        } else {
            drawH = logoS;
            drawW = logoS * aspect;
        }
        ctx.drawImage(logoImage, center - drawW/2, center - drawH/2, drawW, drawH);
    }
}

// ---- Logo Upload ----
let logoImage = new Image();

function handleLogoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        state.logoDataUrl = ev.target.result;
        logoImage.onload = () => {
            drawWheel();
        };
        logoImage.src = ev.target.result;

        $('#logoPreview').classList.remove('hidden');
        $('#logoPreviewImg').src = ev.target.result;
        $('#brandLogo').classList.remove('hidden');
        $('#brandLogoImg').src = ev.target.result;
    };
    reader.readAsDataURL(file);
}

function removeLogo() {
    state.logoDataUrl = null;
    logoImage = new Image();
    $('#logoPreview').classList.add('hidden');
    $('#logoPreviewImg').src = '';
    $('#brandLogo').classList.add('hidden');
    $('#brandLogoImg').src = '';
    $('#logoUpload').value = '';
    drawWheel();
}

// ---- Segments Management ----
function renderSegmentsList() {
    const list = $('#segmentsList');
    list.innerHTML = '';

    state.segments.forEach((seg, i) => {
        const item = document.createElement('div');
        item.className = 'segment-item';
        item.draggable = true;
        item.dataset.index = i;
        item.innerHTML = `
            <span class="drag-handle" title="Ziehen zum Sortieren">⠿</span>
            <input type="text" value="${escapeHtml(seg.text)}" data-index="${i}" class="segment-text-input" placeholder="Segment ${i + 1}">
            <input type="color" value="${seg.color}" data-index="${i}" class="segment-color-input" title="Farbe wählen">
            <button class="btn-remove-segment" data-index="${i}" title="Entfernen">✕</button>
        `;
        list.appendChild(item);
    });

    // Bind segment events
    $$('.segment-text-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const idx = parseInt(e.target.dataset.index);
            state.segments[idx].text = e.target.value;
            drawWheel();
        });
    });

    $$('.segment-color-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const idx = parseInt(e.target.dataset.index);
            state.segments[idx].color = e.target.value;
            drawWheel();
        });
    });

    $$('.btn-remove-segment').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idx = parseInt(e.target.dataset.index);
            if (state.segments.length > 2) {
                state.segments.splice(idx, 1);
                renderSegmentsList();
                drawWheel();
            }
        });
    });

    // Drag & drop sorting
    setupDragAndDrop();
}

function addSegment() {
    const colors = ['#e63946', '#457b9d', '#2a9d8f', '#e9c46a', '#f4a261', '#264653', '#6a4c93', '#1982c4'];
    const color = colors[state.segments.length % colors.length];
    state.segments.push({ text: `Gewinn ${state.segments.length + 1}`, color });
    renderSegmentsList();
    drawWheel();
}

function setupDragAndDrop() {
    let dragIdx = null;

    $$('.segment-item').forEach(item => {
        item.addEventListener('dragstart', (e) => {
            dragIdx = parseInt(item.dataset.index);
            item.style.opacity = '0.5';
            e.dataTransfer.effectAllowed = 'move';
        });

        item.addEventListener('dragend', () => {
            item.style.opacity = '1';
            $$('.segment-item').forEach(el => el.style.borderTop = '');
        });

        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            item.style.borderTop = '2px solid var(--accent)';
        });

        item.addEventListener('dragleave', () => {
            item.style.borderTop = '';
        });

        item.addEventListener('drop', (e) => {
            e.preventDefault();
            item.style.borderTop = '';
            const dropIdx = parseInt(item.dataset.index);
            if (dragIdx !== null && dragIdx !== dropIdx) {
                const [moved] = state.segments.splice(dragIdx, 1);
                state.segments.splice(dropIdx, 0, moved);
                renderSegmentsList();
                drawWheel();
            }
            dragIdx = null;
        });
    });
}

// ---- Spin Logic ----
function spin() {
    if (state.isSpinning || state.segments.length === 0) return;
    state.isSpinning = true;
    spinBtn.disabled = true;
    spinBtn.classList.add('spinning');

    const segments = state.segments;
    const arc = 360 / segments.length;

    // Random winning segment
    const winningIndex = Math.floor(Math.random() * segments.length);

    // Calculate target rotation
    // Pointer is at top. Segment i occupies [i*arc, (i+1)*arc] clockwise from top.
    // CSS rotate(R) moves content clockwise, so pointer sees angle (360 - R%360) % 360.
    // For pointer to land on segment winningIndex: (360 - R%360)%360 = winningIndex*arc + arc/2
    // So R%360 = (360 - winningIndex*arc - arc/2) % 360
    const desiredFinal = ((360 - winningIndex * arc - arc / 2) % 360 + 360) % 360;
    const currentNorm = ((state.currentRotation % 360) + 360) % 360;
    const delta = ((desiredFinal - currentNorm) % 360 + 360) % 360;
    const fullSpins = 5 + Math.floor(Math.random() * 3); // 5-7 full spins
    const totalRotation = fullSpins * 360 + delta;

    const startRotation = state.currentRotation;
    const endRotation = startRotation + totalRotation;
    const duration = state.spinDuration * 1000;
    const startTime = performance.now();

    // Play tick sound effect using AudioContext
    let lastTickSegment = -1;

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Easing: cubic ease-out with slight bounce
        const eased = 1 - Math.pow(1 - progress, 3);

        const currentAngle = startRotation + (endRotation - startRotation) * eased;
        state.currentRotation = currentAngle;

        canvas.style.transform = `rotate(${currentAngle}deg)`;

        // Tick effect – detect segment boundary crossings
        const normalizedAngle = ((currentAngle % 360) + 360) % 360;
        const currentSegment = Math.floor(normalizedAngle / arc) % segments.length;
        if (currentSegment !== lastTickSegment) {
            lastTickSegment = currentSegment;
            playTick(progress);
        }

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // Done
            state.currentRotation = currentAngle % 360;
            state.isSpinning = false;
            spinBtn.disabled = false;
            spinBtn.classList.remove('spinning');

            // Show winner
            setTimeout(() => showWinner(segments[winningIndex].text), 400);
        }
    }

    requestAnimationFrame(animate);
}

// Audio feedback
let audioCtx = null;
function playTick(progress) {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = 600 + (1 - progress) * 400;
        gain.gain.value = 0.05 + (1 - progress) * 0.08;
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) { /* audio not available */ }
}

function showWinner(prize) {
    const overlay = $('#winnerOverlay');
    $('#winnerTitle').textContent = state.winnerMessage;
    $('#winnerPrize').textContent = prize;
    overlay.classList.remove('hidden');
    spawnConfetti();
}

function spawnConfetti() {
    const container = $('#confettiContainer');
    container.innerHTML = '';
    const colors = ['#ffd700', '#ff0040', '#00b4d8', '#e63946', '#2a9d8f', '#f4a261', '#ffffff'];

    for (let i = 0; i < 60; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 100 + '%';
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.width = (Math.random() * 8 + 5) + 'px';
        piece.style.height = (Math.random() * 8 + 5) + 'px';
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
        piece.style.animationDelay = (Math.random() * 0.8) + 's';
        container.appendChild(piece);
    }
}

// ---- Preset Loading ----
function loadPreset(name) {
    const preset = PRESETS[name];
    if (!preset) return;

    const logoBackup = state.logoDataUrl;
    Object.assign(state, JSON.parse(JSON.stringify(preset)));
    state.logoDataUrl = logoBackup; // Keep current logo
    state.currentRotation = 0;
    canvas.style.transform = 'rotate(0deg)';

    applyState();
    renderSegmentsList();
    drawWheel();
}

// ---- Export / Import ----
function exportConfig() {
    const exportData = {
        title: state.title,
        winnerMessage: state.winnerMessage,
        spinButtonText: state.spinButtonText,
        bgColor: state.bgColor,
        titleColor: state.titleColor,
        fontFamily: state.fontFamily,
        segmentFontSize: state.segmentFontSize,
        segmentFontWeight: state.segmentFontWeight,
        segmentTextColor: state.segmentTextColor,
        wheelBorderColor: state.wheelBorderColor,
        wheelBorderWidth: state.wheelBorderWidth,
        pointerColor: state.pointerColor,
        centerColor: state.centerColor,
        spinDuration: state.spinDuration,
        showSegmentDividers: state.showSegmentDividers,
        glowColor: state.glowColor,
        showCenterLogo: state.showCenterLogo,
        logoSize: state.logoSize,
        segments: state.segments,
        logoDataUrl: state.logoDataUrl,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spinning-wheel-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importConfig(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const data = JSON.parse(ev.target.result);
            // Validate minimum fields
            if (!data.segments || !Array.isArray(data.segments)) {
                alert('Ungültige Konfigurationsdatei.');
                return;
            }
            Object.assign(state, data);
            state.currentRotation = 0;
            canvas.style.transform = 'rotate(0deg)';

            // Restore logo if present
            if (state.logoDataUrl) {
                logoImage = new Image();
                logoImage.onload = () => {
                    $('#logoPreview').classList.remove('hidden');
                    $('#logoPreviewImg').src = state.logoDataUrl;
                    $('#brandLogo').classList.remove('hidden');
                    $('#brandLogoImg').src = state.logoDataUrl;
                    drawWheel();
                };
                logoImage.src = state.logoDataUrl;
            }

            applyState();
            renderSegmentsList();
            drawWheel();
        } catch (err) {
            alert('Fehler beim Laden der Konfiguration: ' + err.message);
        }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset file input
}

// ---- Helpers ----
function adjustColor(hex, amount) {
    hex = hex.replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substring(0, 2), 16) + amount));
    const g = Math.max(0, Math.min(255, parseInt(hex.substring(2, 4), 16) + amount));
    const b = Math.max(0, Math.min(255, parseInt(hex.substring(4, 6), 16) + amount));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ---- Start ----
document.addEventListener('DOMContentLoaded', init);
