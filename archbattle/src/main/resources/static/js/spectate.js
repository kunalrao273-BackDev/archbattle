// ─────────────────────────────────────────────
// ArchBattle — Spectator Page Logic
// ─────────────────────────────────────────────

const API_BASE = '/api';
let battleSlug  = null;
let spectatorToken = null;

// ─── On Page Load ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    battleSlug = extractSlugFromUrl();
    if (!battleSlug) {
        showToast('Invalid spectate URL', 'error');
        return;
    }
    joinAsSpectator();
});

// ─── Extract Slug ─────────────────────────────
function extractSlugFromUrl() {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1] || null;
}

// ─── Join as Spectator ────────────────────────
async function joinAsSpectator() {
    try {
        const response = await fetch(
            `${API_BASE}/spectate/${battleSlug}/join`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) throw new Error('Failed to join battle');

        const data = await response.json();
        spectatorToken = data.token;
        const battle   = data.battle;

        renderBattleData(battle);
        connectWebSocket(battleSlug, handleSpectatorEvent);
        showToast('Joined as spectator!', 'success');

    } catch (err) {
        showToast('Failed to join: ' + err.message, 'error');
    }
}

// ─── Render Initial Battle Data ───────────────
function renderBattleData(battle) {
    if (!battle) return;

    const useCaseEl = document.getElementById('spectateUseCase');
    if (useCaseEl) useCaseEl.textContent = battle.useCase;

    const roundEl = document.getElementById('spectateRound');
    if (roundEl) roundEl.textContent = battle.currentRound;

    updateStatusBadge(battle.status);
    updateSpectatorCount(battle.spectatorCount);

    if (battle.messages) {
        battleData.messages.forEach(msg => {
            const cleanContent = stripDiagramFromText(msg.content);
            appendMessage(msg.sender, cleanContent, msg.messageType, msg.roundNumber);
        });
    }

    if (battle.diagrams) {
        const novaDiagrams = battle.diagrams.filter(d => d.architect === 'NOVA');
        const rexDiagrams  = battle.diagrams.filter(d => d.architect === 'REX');

        if (novaDiagrams.length > 0) {
            const latest = novaDiagrams[novaDiagrams.length - 1];
            renderDiagram('novaDiagram', latest.mermaidCode);
        }
        if (rexDiagrams.length > 0) {
            const latest = rexDiagrams[rexDiagrams.length - 1];
            renderDiagram('rexDiagram', latest.mermaidCode);
        }
    }
}

// ─── Handle Spectator WebSocket Events ────────
function handleSpectatorEvent(event) {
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

        case 'ROUND_STARTED':
            updateStatusBadge('IN_PROGRESS');
            updateSpectatorCount(event.spectatorCount);
            showTypingIndicators();
            const roundEl = document.getElementById('spectateRound');
            if (roundEl) roundEl.textContent = event.roundNumber;
            showToast(`Round ${event.roundNumber} started!`, 'info');
            break;

        case 'ROUND_COMPLETED':
            hideTypingIndicators();
            break;

        case 'TIMER_STARTED':
            if (event.content) {
                startCountdown(parseInt(event.content));
            }
            break;

        case 'TIMER_EXPIRED':
            stopCountdown();
            showToast('Round time expired!', 'info');
            break;

        case 'SPECTATOR_COUNT':
            updateSpectatorCount(event.spectatorCount);
            break;

        case 'BOSS_QUESTION':
            appendMessage('BOSS', event.content,
                'QUESTION', event.roundNumber);
            showToast('BOSS interrupted the battle!', 'info');
            break;

        case 'BOSS_ANSWER':
            appendMessage(event.sender, event.content,
                'ANSWER', event.roundNumber);
            break;

        case 'VERDICT':
            appendMessage('AXIOM', event.content,
                'VERDICT', event.roundNumber);
            updateStatusBadge('COMPLETED');
            hideTypingIndicators();
            showToast('AXIOM has delivered the verdict!', 'success');
            setTimeout(() => {
                window.location.href = `/verdict/${battleSlug}`;
            }, 3000);
            break;
    }
}

// ─── Append Message ───────────────────────────
function appendMessage(sender, content, messageType, roundNumber) {
    const boxId = getMessageBoxId(sender);
    const box   = document.getElementById(boxId);
    if (!box) return;

    const existing = box.querySelector('.empty-state');
    if (existing) existing.remove();

    const bubble = document.createElement('div');
    bubble.className = `message-bubble message-${sender.toLowerCase()}`;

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

// ─── Typing Indicators ────────────────────────
function showTypingIndicators() {
    ['novaTyping', 'rexTyping'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'flex';
    });
}

function hideTypingIndicators() {
    ['novaTyping', 'rexTyping'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
}

// ─── Update Status Badge ──────────────────────
function updateStatusBadge(status) {
    const el = document.getElementById('spectateStatus');
    if (!el) return;
    const map = {
        'WAITING':     '<span class="badge badge-warning">WAITING</span>',
        'IN_PROGRESS': '<span class="badge badge-nova">LIVE</span>',
        'COMPLETED':   '<span class="badge badge-success">COMPLETED</span>'
    };
    el.innerHTML = map[status] || `<span class="badge">${status}</span>`;
}

// ─── Update Spectator Count ───────────────────
function updateSpectatorCount(count) {
    const el = document.getElementById('spectatorCount');
    if (el) el.textContent = count || 0;
}

// ─── Leave on Page Unload ─────────────────────
window.addEventListener('beforeunload', () => {
    if (spectatorToken) {
        navigator.sendBeacon(
            `${API_BASE}/spectate/leave?token=${spectatorToken}`
        );
    }
    disconnectWebSocket();
});

// ─── Format Argument Text ─────────────────────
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

// ─── Toast ────────────────────────────────────
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className   = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity    = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}