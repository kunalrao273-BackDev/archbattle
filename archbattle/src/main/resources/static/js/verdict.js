// ─────────────────────────────────────────────
// ArchBattle — Verdict Page Logic
// ─────────────────────────────────────────────

const API_BASE = '/api';
let battleSlug = null;
let battleData = null;

// ─── On Page Load ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    battleSlug = extractSlugFromUrl();
    if (!battleSlug) {
        showToast('Invalid verdict URL', 'error');
        return;
    }
    loadVerdict();
});

// ─── Extract Slug ─────────────────────────────
function extractSlugFromUrl() {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1] || null;
}

// ─── Load Battle + Verdict ────────────────────
async function loadVerdict() {
    try {
        const response = await fetch(`${API_BASE}/battle/${battleSlug}`);
        if (!response.ok) throw new Error('Battle not found');

        battleData = await response.json();
        renderWinnerBanner();
        renderScores();
        renderVerdictText();
        renderDiagrams();
        renderVoteCounts();
        renderShareUrl();

    } catch (err) {
        showToast('Failed to load verdict: ' + err.message, 'error');
    }
}

// ─── Render Winner Banner ─────────────────────
function renderWinnerBanner() {
    if (!battleData) return;

    const banner   = document.getElementById('winnerBanner');
    const nameEl   = document.getElementById('winnerName');
    const subtitle = document.getElementById('winnerSubtitle');

    const winner = battleData.winner || 'DRAW';

    if (nameEl) {
        nameEl.textContent = winner;
        nameEl.className   = `winner-name winner-${winner.toLowerCase()}`;
    }

    if (subtitle) {
        const subtitles = {
            'NOVA': 'Cloud-native wins the day.',
            'REX':  'Pragmatism prevails.',
            'DRAW': 'An evenly matched battle.'
        };
        subtitle.textContent = subtitles[winner] || '';
    }

    if (banner) {
        banner.className = winner === 'NOVA'
            ? 'winner-banner winner-nova-glow'
            : winner === 'REX'
                ? 'winner-banner winner-rex-glow'
                : 'winner-banner';
    }
}

// ─── Render Scores ────────────────────────────
function renderScores() {
    if (!battleData) return;

    const verdictMsg = battleData.messages
        ? battleData.messages.find(m => m.messageType === 'VERDICT')
        : null;

    if (!verdictMsg) return;

    const text = verdictMsg.content;

    const novaScalability  = extractScore(text, 'NOVA_SCALABILITY');
    const novaCost         = extractScore(text, 'NOVA_COST');
    const novaSimplicity   = extractScore(text, 'NOVA_SIMPLICITY');
    const novaCorrectness  = extractScore(text, 'NOVA_CORRECTNESS');
    const rexScalability   = extractScore(text, 'REX_SCALABILITY');
    const rexCost          = extractScore(text, 'REX_COST');
    const rexSimplicity    = extractScore(text, 'REX_SIMPLICITY');
    const rexCorrectness   = extractScore(text, 'REX_CORRECTNESS');

    const novaTotal = novaScalability + novaCost +
                      novaSimplicity  + novaCorrectness;
    const rexTotal  = rexScalability  + rexCost  +
                      rexSimplicity   + rexCorrectness;

    setScore('novaScalability',    novaScalability);
    setScore('novaCost',           novaCost);
    setScore('novaSimplicity',     novaSimplicity);
    setScore('novaCorrectness',    novaCorrectness);
    setScore('rexScalability',     rexScalability);
    setScore('rexCost',            rexCost);
    setScore('rexSimplicity',      rexSimplicity);
    setScore('rexCorrectness',     rexCorrectness);

    const novaTotalEl = document.getElementById('novaTotalScore');
    const rexTotalEl  = document.getElementById('rexTotalScore');
    if (novaTotalEl) novaTotalEl.textContent = `${novaTotal}/40`;
    if (rexTotalEl)  rexTotalEl.textContent  = `${rexTotal}/40`;

    setTimeout(() => {
        setBar('novaScalabilityBar', novaScalability);
        setBar('novaCostBar',        novaCost);
        setBar('novaSimplicityBar',  novaSimplicity);
        setBar('novaCorrectnessBar', novaCorrectness);
        setBar('rexScalabilityBar',  rexScalability);
        setBar('rexCostBar',         rexCost);
        setBar('rexSimplicityBar',   rexSimplicity);
        setBar('rexCorrectnessBar',  rexCorrectness);
    }, 300);
}

// ─── Render Verdict Text ──────────────────────
function renderVerdictText() {
    if (!battleData) return;

    const el = document.getElementById('verdictText');
    if (!el) return;

    const verdictMsg = battleData.messages
        ? battleData.messages.find(m => m.messageType === 'VERDICT')
        : null;

    if (verdictMsg) {
        el.innerHTML = formatArgument(verdictMsg.content);
    } else if (battleData.status !== 'COMPLETED') {
        el.textContent = 'Battle is still in progress. Verdict not yet delivered.';
    } else {
        el.textContent = 'Verdict not available.';
    }
}

// ─── Render Diagrams ──────────────────────────
function renderDiagrams() {
    if (!battleData || !battleData.diagrams) return;

    const novaDiagrams = battleData.diagrams.filter(d => d.architect === 'NOVA');
    const rexDiagrams  = battleData.diagrams.filter(d => d.architect === 'REX');

    if (novaDiagrams.length > 0) {
        const latest = novaDiagrams[novaDiagrams.length - 1];
        renderDiagram('novaDiagramVerdict', latest.mermaidCode);
    }
    if (rexDiagrams.length > 0) {
        const latest = rexDiagrams[rexDiagrams.length - 1];
        renderDiagram('rexDiagramVerdict', latest.mermaidCode);
    }
}

// ─── Render Vote Counts ───────────────────────
function renderVoteCounts() {
    if (!battleData) return;

    const novaVotes  = battleData.novaVotes || 0;
    const rexVotes   = battleData.rexVotes  || 0;
    const totalVotes = novaVotes + rexVotes;

    const novaEl = document.getElementById('novaVoteCount');
    const rexEl  = document.getElementById('rexVoteCount');
    const fillEl = document.getElementById('communityVoteFill');

    if (novaEl) novaEl.textContent = novaVotes;
    if (rexEl)  rexEl.textContent  = rexVotes;

    if (fillEl && totalVotes > 0) {
        const percent = Math.round((novaVotes / totalVotes) * 100);
        fillEl.style.width = `${percent}%`;
    }
}

// ─── Render Share URL ─────────────────────────
function renderShareUrl() {
    if (!battleData) return;
    const el = document.getElementById('verdictShareUrl');
    if (el) el.textContent = battleData.shareUrl || window.location.href;
}

// ─── Cast Vote ────────────────────────────────
async function castVote(choice) {
    try {
        const response = await fetch(
            `${API_BASE}/battle/${battleSlug}/vote`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ choice })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Vote failed');
        }

        showToast(`Voted for ${choice}!`, 'success');

        const votingArea = document.getElementById('votingArea');
        if (votingArea) {
            votingArea.innerHTML = `
                <div class="badge badge-success"
                     style="font-size:1rem; padding:12px 24px;">
                    ✓ You voted for ${choice}
                </div>`;
        }

        await loadVerdict();

    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ─── Copy Verdict Link ────────────────────────
function copyVerdictLink() {
    const url = battleData
        ? battleData.shareUrl
        : window.location.href;
    navigator.clipboard.writeText(url)
        .then(() => showToast('Link copied!', 'success'))
        .catch(() => showToast('Could not copy link', 'error'));
}

// ─── Score Helpers ────────────────────────────
function extractScore(text, field) {
    try {
        const marker = field + ': ';
        const start  = text.indexOf(marker);
        if (start === -1) return 5;
        const vs  = start + marker.length;
        const ve  = text.indexOf('\n', vs);
        return parseInt(text.substring(vs, ve === -1
            ? text.length : ve).trim()) || 5;
    } catch {
        return 5;
    }
}

function setScore(elementId, value) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = value;
}

function setBar(elementId, value) {
    const el = document.getElementById(elementId);
    if (el) el.style.width = `${(value / 10) * 100}%`;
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