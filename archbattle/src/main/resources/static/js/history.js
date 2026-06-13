// ─────────────────────────────────────────────
// ArchBattle — History Page Logic
// ─────────────────────────────────────────────

const API_BASE = '/api';
let allBattles    = [];
let activeFilter  = 'all';
let searchQuery   = '';

// ─── On Page Load ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadAllBattles();
});

// ─── Load All Battles ─────────────────────────
async function loadAllBattles() {
    const grid = document.getElementById('battlesGrid');

    try {
        const response = await fetch(`${API_BASE}/battle/all`);
        if (!response.ok) throw new Error('Failed to load battles');

        allBattles = await response.json();
        updateStats();
        renderBattles();

    } catch (err) {
        if (grid) {
            grid.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1">
                    <p>Could not load battles. Please refresh.</p>
                </div>`;
        }
    }
}

// ─── Update Stats ─────────────────────────────
function updateStats() {
    const totalEl  = document.getElementById('totalBattles');
    const novaEl   = document.getElementById('novaWins');
    const rexEl    = document.getElementById('rexWins');
    const votesEl  = document.getElementById('totalVotes');

    const novaWins  = allBattles.filter(b => b.winner === 'NOVA').length;
    const rexWins   = allBattles.filter(b => b.winner === 'REX').length;
    const totalVotes = allBattles.reduce((sum, b) =>
        sum + (b.novaVotes || 0) + (b.rexVotes || 0), 0);

    if (totalEl) totalEl.textContent = allBattles.length;
    if (novaEl)  novaEl.textContent  = novaWins;
    if (rexEl)   rexEl.textContent   = rexWins;
    if (votesEl) votesEl.textContent = totalVotes;
}

// ─── Filter Battles ───────────────────────────
function filterBattles(filter, btn) {
    activeFilter = filter;

    document.querySelectorAll('.filter-tab').forEach(t => {
        t.classList.remove('active');
    });
    if (btn) btn.classList.add('active');

    renderBattles();
}

// ─── Search Battles ───────────────────────────
function searchBattles(query) {
    searchQuery = query.toLowerCase();
    renderBattles();
}

// ─── Get Filtered Battles ─────────────────────
function getFilteredBattles() {
    let filtered = [...allBattles];

    switch (activeFilter) {
        case 'completed':
            filtered = filtered.filter(b => b.status === 'COMPLETED');
            break;
        case 'in_progress':
            filtered = filtered.filter(b => b.status !== 'COMPLETED');
            break;
        case 'nova_won':
            filtered = filtered.filter(b => b.winner === 'NOVA');
            break;
        case 'rex_won':
            filtered = filtered.filter(b => b.winner === 'REX');
            break;
    }

    if (searchQuery) {
        filtered = filtered.filter(b =>
            b.useCase.toLowerCase().includes(searchQuery) ||
            b.slug.toLowerCase().includes(searchQuery)
        );
    }

    return filtered;
}

// ─── Render Battles ───────────────────────────
function renderBattles() {
    const grid       = document.getElementById('battlesGrid');
    const emptyState = document.getElementById('emptyState');
    const filtered   = getFilteredBattles();

    if (!grid) return;

    if (filtered.length === 0) {
        grid.style.display       = 'none';
        emptyState.style.display = 'block';
        return;
    }

    grid.style.display       = 'grid';
    emptyState.style.display = 'none';
    grid.innerHTML = filtered.map(b => renderBattleCard(b)).join('');
}

// ─── Render Single Battle Card ────────────────
function renderBattleCard(battle) {
    const url = battle.status === 'COMPLETED'
        ? `/verdict/${battle.slug}`
        : `/battle/${battle.slug}`;

    const winnerTag = battle.winner
        ? `<span class="winner-tag winner-${battle.winner.toLowerCase()}">
               ${battle.winner} WON
           </span>`
        : battle.status === 'COMPLETED'
            ? `<span class="winner-tag winner-draw">DRAW</span>`
            : `<span class="badge badge-warning">IN PROGRESS</span>`;

    const totalVotes  = (battle.novaVotes || 0) + (battle.rexVotes || 0);
    const novaPercent = totalVotes > 0
        ? Math.round((battle.novaVotes / totalVotes) * 100) : 50;

    const timeAgo = formatTimeAgo(battle.createdAt);

    return `
        <a href="${url}" class="battle-card">
            <div class="flex-between" style="margin-bottom:8px;">
                <div class="battle-card-title">
                    ${escapeHtml(battle.useCase)}
                </div>
                ${winnerTag}
            </div>

            <div class="battle-card-scores">
                <div class="score-pill score-pill-nova">
                    <span class="score-name score-nova">NOVA</span>
                    <span class="score-value">${battle.novaVotes || 0} votes</span>
                </div>
                <div class="score-pill score-pill-rex">
                    <span class="score-name score-rex">REX</span>
                    <span class="score-value">${battle.rexVotes || 0} votes</span>
                </div>
            </div>

            <div class="vote-bar">
                <span class="score-nova"
                      style="font-size:0.75rem; font-weight:700;">
                    ${novaPercent}%
                </span>
                <div class="vote-track">
                    <div class="vote-fill-nova"
                         style="width:${novaPercent}%"></div>
                </div>
                <span class="score-rex"
                      style="font-size:0.75rem; font-weight:700;">
                    ${100 - novaPercent}%
                </span>
            </div>

            <div class="battle-card-footer">
                <span>Round ${battle.currentRound}/3</span>
                <span>${battle.spectatorCount || 0} watched</span>
                <span>${timeAgo}</span>
            </div>
        </a>`;
}

// ─── Utilities ────────────────────────────────
function formatTimeAgo(dateString) {
    if (!dateString) return 'just now';
    const date     = new Date(dateString);
    const now      = new Date();
    const diffMs   = now - date;
    const diffMins  = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays  = Math.floor(diffMs / 86400000);

    if (diffMins < 1)   return 'just now';
    if (diffMins < 60)  return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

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