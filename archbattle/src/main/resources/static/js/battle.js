// ─────────────────────────────────────────────
// ArchBattle — Battle Arena Logic
// ─────────────────────────────────────────────

const API_BASE = '/api';
let battleSlug = null;
let battleData = null;
let currentTarget = 'NOVA';
let roundInProgress = false;

// ─── On Page Load ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    battleSlug = extractSlugFromUrl();
    if (!battleSlug) {
        showToast('Invalid battle URL', 'error');
        return;
    }
    loadBattle();
});

// ─── Extract Slug from URL ────────────────────
function extractSlugFromUrl() {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1] || null;
}

// ─── Load Battle Data ─────────────────────────
async function loadBattle() {
    try {
        const response = await fetch(`${API_BASE}/battle/${battleSlug}`);
        if (!response.ok) throw new Error('Battle not found');

        battleData = await response.json();
        renderBattleHeader();
        renderAllMessages();
        renderAllDiagrams();
        updateControls();
        updateRageMeters();

        connectWebSocket(battleSlug, handleWebSocketEvent);

    } catch (err) {
        showToast('Failed to load battle: ' + err.message, 'error');
    }
}

// ─── Render Battle Header ─────────────────────
function renderBattleHeader() {
    if (!battleData) return;

    document.title = `ArchBattle — ${battleData.useCase}`;

    const useCaseEl = document.getElementById('useCaseDisplay');
    if (useCaseEl) useCaseEl.textContent = battleData.useCase;

    const shareUrl = document.getElementById('shareUrl');
    if (shareUrl) shareUrl.textContent = battleData.shareUrl;

    const spectateLink = document.getElementById('spectateLink');
    if (spectateLink) {
        spectateLink.href = `/spectate/${battleSlug}`;
    }

    const roundEl = document.getElementById('currentRound');
    if (roundEl) roundEl.textContent = battleData.currentRound;

    updateStatusBadge(battleData.status);
    updateSpectatorCount(battleData.spectatorCount);
}

// ─── Render All Messages ──────────────────────
function renderAllMessages() {
    if (!battleData || !battleData.messages) return;

    clearMessageBoxes();

    battleData.messages.forEach(msg => {
        const cleanContent = stripDiagramFromText(msg.content);
        appendMessage(msg.sender, cleanContent,
            msg.messageType, msg.roundNumber, msg.id);
    });
}

// ─── Clear All Message Boxes ──────────────────
function clearMessageBoxes() {
    const boxes = ['novaMessages', 'rexMessages', 'axiomMessages', 'bossMessages'];
    boxes.forEach(id => {
        const box = document.getElementById(id);
        if (box) box.innerHTML = '';
    });
}

// ─── Append Single Message ────────────────────
function appendMessage(sender, content, messageType, roundNumber, messageId) {
console.log('RAW CONTENT:', content); // ← ADD THIS LINE
    const boxId = getMessageBoxId(sender);
    const box   = document.getElementById(boxId);
    if (!box) return;

    // Remove empty state if present
    const emptyState = box.querySelector('.empty-state');
    if (emptyState) emptyState.remove();

    const bubble = document.createElement('div');
    bubble.className = `message-bubble message-${sender.toLowerCase()}`;

    // Stamp unique ID to prevent duplicates
    if (messageId) {
        bubble.id = `msg-${messageId}`;
    }

    const header = document.createElement('div');
    header.style.cssText = `
        display:         flex;
        justify-content: space-between;
        align-items:     center;
        margin-bottom:   8px;
        font-size:       0.75rem;
        color:           var(--text-muted);
    `;
    header.innerHTML = `
        <span style="font-weight:700; text-transform:uppercase;
                     letter-spacing:0.05em;">
            ${messageType || ''}
        </span>
        <span>Round ${roundNumber || 0}</span>
    `;

    const contentEl = document.createElement('div');
    contentEl.style.lineHeight = '1.7';
    contentEl.innerHTML = formatArgument(content);

    bubble.appendChild(header);
    bubble.appendChild(contentEl);
    box.appendChild(bubble);
    box.scrollTop = box.scrollHeight;
}

// ─── Get Message Box ID ───────────────────────
function getMessageBoxId(sender) {
    const map = {
        'NOVA':  'novaMessages',
        'REX':   'rexMessages',
        'AXIOM': 'axiomMessages',
        'BOSS':  'bossMessages'
    };
    return map[sender] || 'axiomMessages';
}

// ─── Render All Diagrams ──────────────────────
function renderAllDiagrams() {
    if (!battleData || !battleData.diagrams) return;

    const novaDiagrams = battleData.diagrams.filter(d => d.architect === 'NOVA');
    const rexDiagrams  = battleData.diagrams.filter(d => d.architect === 'REX');

    if (novaDiagrams.length > 0) {
        const latest = novaDiagrams[novaDiagrams.length - 1];
        renderDiagram('novaDiagram', latest.mermaidCode);
    }

    if (rexDiagrams.length > 0) {
        const latest = rexDiagrams[rexDiagrams.length - 1];
        renderDiagram('rexDiagram', latest.mermaidCode);
    }
}
/*
// ─── Update Controls ──────────────────────────
function updateControls() {
    if (!battleData) return;

    const nextRoundBtn  = document.getElementById('nextRoundBtn');
    const nextRoundText = document.getElementById('nextRoundText');
    const verdictBtn    = document.getElementById('verdictBtn');

    if (battleData.status === 'COMPLETED') {
        if (nextRoundBtn) nextRoundBtn.style.display = 'none';
        if (verdictBtn)   verdictBtn.style.display   = 'none';
        showVerdictLink();
        return;
    }

    const round = battleData.currentRound;

    if (round === 0) {
        if (nextRoundText) nextRoundText.textContent = '⚔ Start Round 1';
        if (nextRoundBtn)  nextRoundBtn.style.display = 'inline-flex';
        if (verdictBtn)    verdictBtn.style.display   = 'none';
        return;
    }

    if (round >= 3) {
        if (nextRoundBtn) nextRoundBtn.style.display = 'none';
        if (verdictBtn)   verdictBtn.style.display   = 'inline-flex';
        return;
    }

    if (nextRoundText) {
        nextRoundText.textContent = `⚔ Start Round ${round + 1}`;
    }
    if (nextRoundBtn) nextRoundBtn.style.display = 'inline-flex';
    if (verdictBtn)   verdictBtn.style.display   = 'none';
} */

// ─── Trigger Next Round ───────────────────────
/*  async function triggerNextRound() {
    if (roundInProgress) {
        showToast('Round already in progress...', 'info');
        return;
    }

    roundInProgress = true;
    const btn     = document.getElementById('nextRoundBtn');
    const btnText = document.getElementById('nextRoundText');
    const spinner = document.getElementById('nextRoundSpinner');

    setButtonLoading(btn, btnText, spinner, true);
    showTypingIndicators();

    try {
        const response = await fetch(`${API_BASE}/battle/${battleSlug}/next-round`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to start round');
        }

        const round = await response.json();
        console.log('RAW ROUND JSON:', JSON.stringify(round)); // ← ADD THIS
        handleRoundResponse(round);

    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    } finally {
        roundInProgress = false;
        hideTypingIndicators();
        setButtonLoading(btn, btnText, spinner, false);
    }
}  */

function updateControls() {
    const nextRoundBtn  = document.getElementById('nextRoundBtn');
    const nextRoundText = document.getElementById('nextRoundText');
    const verdictBtn    = document.getElementById('verdictBtn');

    if (!battleData) return;

    const round  = battleData.currentRound || 0;
    const status = battleData.status;

    if (status === 'COMPLETED') {
        if (nextRoundBtn) nextRoundBtn.style.display = 'none';
        if (verdictBtn)   verdictBtn.style.display   = 'none';
        showVerdictLink();
        return;
    }

    if (round >= 3) {
        if (nextRoundBtn) nextRoundBtn.style.display  = 'none';
        if (verdictBtn)   verdictBtn.style.display    = 'inline-flex';
        return;
    }

    if (nextRoundBtn) nextRoundBtn.style.display = 'inline-flex';
    if (verdictBtn)   verdictBtn.style.display   = 'none';

    if (nextRoundText) {
        nextRoundText.textContent = round === 0
            ? '⚔ Start Round 1'
            : `⚔ Start Round ${round + 1}`;
    }
}

function handleRoundResponse(round) {
    if (!round) return;

   if (round.messages) {
       round.messages.forEach(msg => {
           // Only append if this message ID is not already displayed
           const existingId = `msg-${msg.id}`;
           if (!document.getElementById(existingId)) {
               const cleanContent = stripDiagramFromText(msg.content);
               appendMessage(msg.sender, cleanContent,
                   msg.messageType, msg.roundNumber, msg.id);
           }
       });
   }

    if (round.diagrams) {
        round.diagrams.forEach(diagram => {
            const containerId = diagram.architect === 'NOVA'
                ? 'novaDiagram' : 'rexDiagram';
            renderDiagram(containerId, diagram.mermaidCode);
        });
    }

    const roundEl = document.getElementById('currentRound');
    if (roundEl) roundEl.textContent = round.roundNumber;

    if (round.durationSeconds) {
        startCountdown(round.durationSeconds);
    }

    // ── Critical fix — update battleData before calling updateControls ──
    if (!battleData) battleData = {};
    battleData.currentRound = round.roundNumber;
    battleData.status       = round.roundStatus === 'COMPLETED'
        ? battleData.status
        : 'IN_PROGRESS';

    updateRageMeters();
    updateControls();
    showToast(`Round ${round.roundNumber} complete!`, 'success');
}


async function triggerNextRound() {
    if (roundInProgress) {
        showToast('Round already in progress...', 'info');
        return;
    }

    roundInProgress = true;
    const btn     = document.getElementById('nextRoundBtn');
    const btnText = document.getElementById('nextRoundText');
    const spinner = document.getElementById('nextRoundSpinner');

    setButtonLoading(btn, btnText, spinner, true);
    showTypingIndicators();

    console.log('--- TRIGGERING NEXT ROUND ---');
    console.log('Battle slug:', battleSlug);

    try {
        const response = await fetch(`${API_BASE}/battle/${battleSlug}/next-round`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);

        const rawText = await response.text();
        console.log('RAW RESPONSE TEXT:', rawText);

        if (!response.ok) {
            throw new Error('Failed to start round: ' + rawText);
        }

        const round = JSON.parse(rawText);
        console.log('PARSED ROUND:', round);
        console.log('MESSAGES IN ROUND:', round.messages);

        handleRoundResponse(round);

    } catch (err) {
        console.error('ERROR IN triggerNextRound:', err);
        showToast('Error: ' + err.message, 'error');
    } finally {
        roundInProgress = false;
        hideTypingIndicators();
        setButtonLoading(btn, btnText, spinner, false);
    }
}

// ─── Handle Round Response ────────────────────
 /* function handleRoundResponse(round) {
 console.log('ROUND RESPONSE:', JSON.stringify(round)); // ← ADD THIS
    if (!round) return;

   if (round.messages) {
       round.messages.forEach(msg => {
           const cleanContent = stripDiagramFromText(msg.content);
           appendMessage(msg.sender, cleanContent, msg.messageType, msg.roundNumber);
       });
   }

    if (round.diagrams) {
        round.diagrams.forEach(diagram => {
            const containerId = diagram.architect === 'NOVA'
                ? 'novaDiagram' : 'rexDiagram';
            renderDiagram(containerId, diagram.mermaidCode);
        });
    }

    const roundEl = document.getElementById('currentRound');
    if (roundEl) roundEl.textContent = round.roundNumber;

    if (round.durationSeconds) {
        startCountdown(round.durationSeconds);
    }

    if (battleData) {
        battleData.currentRound = round.roundNumber;
    }

    updateControls();
    showToast(`Round ${round.roundNumber} complete!`, 'success');
}

*/

// ─── Ask BOSS Question ────────────────────────
async function askBossQuestion() {
    const input   = document.getElementById('bossQuestionInput');
    const btn     = document.getElementById('bossAskBtn');
    const btnText = document.getElementById('bossAskText');
    const spinner = document.getElementById('bossSpinner');

    const question = input.value.trim();
    if (!question) {
        showToast('Please enter a question', 'info');
        input.focus();
        return;
    }

    setButtonLoading(btn, btnText, spinner, true);

    appendMessage('BOSS',
        `[To ${currentTarget}]: ${question}`,
        'QUESTION', battleData ? battleData.currentRound : 0);

    try {
        const response = await fetch(
            `${API_BASE}/battle/${battleSlug}/boss-question`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question, target: currentTarget })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to ask question');
        }

        const answer = await response.json();

        appendMessage(currentTarget, answer.answer,
            'ANSWER', answer.roundNumber);

        input.value = '';
        showToast(`${currentTarget} answered your question`, 'success');

    } catch (err) {
        showToast('Error: ' + err.message, 'error');
    } finally {
        setButtonLoading(btn, btnText, spinner, false);
    }
}

// ─── Request Verdict ──────────────────────────
async function requestVerdict() {
    const btn = document.getElementById('verdictBtn');
    if (btn) btn.disabled = true;

    showTypingIndicator('axiomTyping');

    try {
        const response = await fetch(
            `${API_BASE}/battle/${battleSlug}/verdict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to get verdict');
        }

        const verdict = await response.json();

        appendMessage('AXIOM',
            `WINNER: ${verdict.winner}\n\n${verdict.verdictText}`,
            'VERDICT', battleData ? battleData.currentRound : 3);

        showToast(`AXIOM declares ${verdict.winner} the winner!`, 'success');

        setTimeout(() => {
            window.location.href = `/verdict/${battleSlug}`;
        }, 2000);

    } catch (err) {
        showToast('Error: ' + err.message, 'error');
        if (btn) btn.disabled = false;
    } finally {
        hideTypingIndicator('axiomTyping');
    }
}

// ─── Set Target ───────────────────────────────
function setTarget(target) {
    currentTarget = target;

    const novaBtn = document.getElementById('targetNova');
    const rexBtn  = document.getElementById('targetRex');

    if (novaBtn) {
        novaBtn.className = target === 'NOVA'
            ? 'target-btn active-nova' : 'target-btn';
    }
    if (rexBtn) {
        rexBtn.className = target === 'REX'
            ? 'target-btn active-rex' : 'target-btn';
    }
}

// ─── WebSocket Event Handler ──────────────────
function handleWebSocketEvent(event) {
    if (!event) return;

    switch (event.eventType) {
        case 'NEW_MESSAGE':
            appendMessage(event.sender, event.content,
                'MESSAGE', event.roundNumber);
            if (event.mermaidCode) {
                const id = event.sender === 'NOVA'
                    ? 'novaDiagram' : 'rexDiagram';
                renderDiagram(id, event.mermaidCode);
            }
            break;

            case 'NEW_MESSAGE':
                // Skip — messages already added from REST response
                // WebSocket is only for spectators
                if (event.mermaidCode) {
                    const id = event.sender === 'NOVA'
                        ? 'novaDiagram' : 'rexDiagram';
                    renderDiagram(id, event.mermaidCode);
                }
                break;

        case 'ROUND_STARTED':
            updateStatusBadge('IN_PROGRESS');
            updateSpectatorCount(event.spectatorCount);
            break;

        case 'ROUND_COMPLETED':
            hideTypingIndicators();
            break;

        case 'TIMER_STARTED':
            if (event.content) {
                startCountdown(parseInt(event.content));
            }
            break;

        case 'SPECTATOR_COUNT':
            updateSpectatorCount(event.spectatorCount);
            break;

        case 'BOSS_QUESTION':
            appendMessage('BOSS', event.content,
                'QUESTION', event.roundNumber);
            break;

        case 'BOSS_ANSWER':
            appendMessage(event.sender, event.content,
                'ANSWER', event.roundNumber);
            break;

        case 'VERDICT':
            appendMessage('AXIOM', event.content,
                'VERDICT', event.roundNumber);
            updateStatusBadge('COMPLETED');
            break;

        case 'BATTLE_COMPLETED':
            updateStatusBadge('COMPLETED');
            updateControls();
            break;
    }
}

// ─── Show Verdict Link ────────────────────────
function showVerdictLink() {
    const controls = document.querySelector('.battle-controls');
    if (!controls) return;
    controls.innerHTML = `
        <a href="/verdict/${battleSlug}" class="btn btn-axiom btn-lg">
            ⚖ View AXIOM Verdict
        </a>`;
}

// ─── Update Status Badge ──────────────────────
function updateStatusBadge(status) {
    const el = document.getElementById('battleStatus');
    if (!el) return;

    const map = {
        'WAITING':    '<span class="badge badge-warning">WAITING</span>',
        'IN_PROGRESS':'<span class="badge badge-nova">IN PROGRESS</span>',
        'COMPLETED':  '<span class="badge badge-success">COMPLETED</span>'
    };
    el.innerHTML = map[status] || `<span class="badge">${status}</span>`;
}

// ─── Update Spectator Count ───────────────────
function updateSpectatorCount(count) {
    const el = document.getElementById('spectatorCount');
    if (el) el.textContent = count || 0;
}

// ─── Update Rage Meters ───────────────────────
function updateRageMeters() {
    if (!battleData) return;
    renderRageMeter('novaRageMeter', battleData.novaRageLevel, 'nova');
    renderRageMeter('rexRageMeter',  battleData.rexRageLevel,  'rex');
}

function renderRageMeter(containerId, level, persona) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const existing = container.querySelectorAll('.rage-pip');
    existing.forEach(p => p.remove());

    for (let i = 1; i <= 5; i++) {
        const pip = document.createElement('div');
        pip.className = `rage-pip ${i <= level ? 'active-' + persona : ''}`;
        container.appendChild(pip);
    }
}

// ─── Typing Indicators ────────────────────────
function showTypingIndicators() {
    showTypingIndicator('novaTyping');
    showTypingIndicator('rexTyping');
}

function hideTypingIndicators() {
    hideTypingIndicator('novaTyping');
    hideTypingIndicator('rexTyping');
}

function showTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'flex';
}

function hideTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
}

// ─── Copy Share Link ──────────────────────────
function copyShareLink() {
    if (!battleData) return;
    navigator.clipboard.writeText(battleData.shareUrl)
        .then(() => showToast('Share link copied!', 'success'))
        .catch(() => showToast('Could not copy link', 'error'));
}

// ─── Button Loading State ─────────────────────
function setButtonLoading(btn, btnText, spinner, loading) {
    if (btn)     btn.disabled             = loading;
    if (btnText) btnText.style.display    = loading ? 'none'   : 'inline';
    if (spinner) spinner.style.display    = loading ? 'block'  : 'none';
}
// ─── Format Argument Text ─────────────────────
function formatArgument(text) {
    if (!text) return '';

    // ── Step 1: Strip all diagram blocks aggressively ──
    text = text.replace(/\[DIAGRAM\][\s\S]*?\[\/DIAGRAM\]/gi, '');
    text = text.replace(/\[ARGUMENT\]/gi, '');
    text = text.replace(/\[\/ARGUMENT\]/gi, '');

    // Strip raw mermaid graph blocks
    text = text.replace(/```mermaid[\s\S]*?```/gi, '');
    text = text.replace(/graph\s+(TD|LR|TB|RL)[\s\S]*/i, '');

    // Strip any leftover node-looking lines like: A[Something] --> B[Something]
    text = text.replace(/^[A-Z0-9]+\[.*?\].*/gm, '');
    text = text.replace(/^[A-Z0-9]+\s*--[->]+\s*.*/gm, '');
    text = text.replace(/^subgraph.*/gm, '');
    text = text.replace(/^end\s*$/gm, '');

    text = text.trim();

    // ── Step 2: Convert markdown to HTML ──

    // ## Headings
    text = text.replace(/^##\s+(.+)$/gm, `
        <div style="
            font-weight: 700;
            font-size: 0.92rem;
            color: var(--text-primary);
            margin: 16px 0 6px 0;
            padding-bottom: 4px;
            border-bottom: 1px solid var(--border-primary);
            text-transform: uppercase;
            letter-spacing: 0.05em;">
            $1
        </div>`);

    // **bold**
    text = text.replace(/\*\*(.+?)\*\*/g,
        '<strong style="color:var(--text-primary);">$1</strong>');

    // Bullet lines starting with -
    text = text.replace(/^[-•]\s+(.+)$/gm, `
        <div style="
            display: flex;
            gap: 8px;
            margin: 5px 0;
            padding-left: 6px;
            font-size: 0.88rem;">
            <span style="color:var(--nova-primary); flex-shrink:0; margin-top:2px;">▸</span>
            <span>$1</span>
        </div>`);

    // Double newlines to spacing
    text = text.replace(/\n{2,}/g, '<div style="margin:6px 0;"></div>');

    // Single newlines
    text = text.replace(/\n/g, ' ');

    // ── Step 3: If after all stripping the text is empty, show fallback ──
    const stripped = text.replace(/<[^>]+>/g, '').trim();
    if (!stripped) {
        return '<span style="color:var(--text-muted); font-style:italic;">Generating response...</span>';
    }

    return text;
}

// ─── Strip Diagram Block from Text ───────────
function stripDiagramFromText(text) {
    if (!text) return '';

    // Remove [DIAGRAM]...[/DIAGRAM] block
    text = text.replace(/\[DIAGRAM\][\s\S]*?\[\/DIAGRAM\]/gi, '');

    // Remove [ARGUMENT] tags
    text = text.replace(/\[ARGUMENT\]/gi, '');
    text = text.replace(/\[\/ARGUMENT\]/gi, '');

    // Remove graph TD or graph LR blocks
    text = text.replace(/graph\s+(TD|LR|TB|RL)[\s\S]*/i, '');

    // Remove mermaid code fences
    text = text.replace(/```mermaid[\s\S]*?```/gi, '');

    // Remove lines that look like diagram nodes: A[Something] --> B[Something]
    text = text.replace(/^[A-Za-z0-9_]+[\s]*(?:-->|==>|-.->|---)[\s\S]*/gm, '');
    text = text.replace(/^[A-Za-z0-9_]+\[.*\].*$/gm, '');
    text = text.replace(/^subgraph[\s\S]*$/gm, '');
    text = text.replace(/^end\s*$/gm, '');

    return text.trim();
}

// ─── Toast Notification ───────────────────────
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity    = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}