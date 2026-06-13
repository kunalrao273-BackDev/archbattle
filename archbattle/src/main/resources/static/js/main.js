// ─────────────────────────────────────────────
// ArchBattle — Home Page Logic
// ─────────────────────────────────────────────

const API_BASE = '/api';

// ─── On Page Load ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadRecentBattles();
    setupCharCounter();
    setupEnterKey();
});

// ─── Character Counter ────────────────────────
function setupCharCounter() {
    const input = document.getElementById('useCaseInput');
    const counter = document.getElementById('charCount');
    if (!input || !counter) return;

    input.addEventListener('input', () => {
        counter.textContent = input.value.length;
        if (input.value.length > 250) {
            counter.style.color = 'var(--warning)';
        } else if (input.value.length > 280) {
            counter.style.color = 'var(--danger)';
        } else {
            counter.style.color = 'var(--text-muted)';
        }
    });
}

// ─── Enter Key Support ────────────────────────
function setupEnterKey() {
    const input = document.getElementById('useCaseInput');
    if (!input) return;
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') startBattle();
    });
}

// ─── Set Use Case from Chip ───────────────────
function setUseCase(text) {
    const input = document.getElementById('useCaseInput');
    if (!input) return;
    input.value = text;
    input.focus();
    const counter = document.getElementById('charCount');
    if (counter) counter.textContent = text.length;
}

// ─── Start Battle ─────────────────────────────
async function startBattle() {
    const input = document.getElementById('useCaseInput');
    const btn = document.getElementById('startBtn');
    const btnText = document.getElementById('startBtnText');
    const spinner = document.getElementById('startSpinner');
    const errorMsg = document.getElementById('errorMsg');

    const useCase = input.value.trim();

    if (!useCase) {
        showError('Please enter a use case to start the battle.');
        input.focus();
        return;
    }

    if (useCase.length < 5) {
        showError('Use case must be at least 5 characters.');
        return;
    }

    setLoading(true, btn, btnText, spinner);
    hideError(errorMsg);

    try {
        const response = await fetch(`${API_BASE}/battle/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ useCase })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to start battle');
        }

        const battle = await response.json();
        showToast('Battle created! Entering arena...', 'success');

        setTimeout(() => {
            window.location.href = `/battle/${battle.slug}`;
        }, 800);

    } catch (err) {
        showError(err.message || 'Something went wrong. Please try again.');
        setLoading(false, btn, btnText, spinner);
    }
}

// ─── Load Recent Battles ──────────────────────
async function loadRecentBattles() {
    const container = document.getElementById('recentBattlesList');
    if (!container) return;

    try {
        const response = await fetch(`${API_BASE}/battle/all`);
        if (!response.ok) throw new Error('Failed to load battles');

        const battles = await response.json();

        if (battles.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="grid-column:1/-1">
                    <div class="empty-state-icon">⚔</div>
                    <p>No battles yet. Start the first one!</p>
                </div>`;
            return;
        }

        const recent = battles.slice(0, 6);
        container.innerHTML = recent.map(b => renderBattleCard(b)).join('');

    } catch (err) {
        container.innerHTML = `
            <div class="empty-state" style="grid-column:1/-1">
                <p>Could not load recent battles.</p>
            </div>`;
    }
}

// ─── Render Battle Card ───────────────────────
function renderBattleCard(battle) {
    const winnerTag = battle.winner
        ? `<span class="winner-tag winner-${battle.winner.toLowerCase()}">
               ${battle.winner} WON
           </span>`
        : `<span class="badge badge-warning">IN PROGRESS</span>`;

    const timeAgo = formatTimeAgo(battle.createdAt);
    const url = battle.status === 'COMPLETED'
        ? `/verdict/${battle.slug}`
        : `/battle/${battle.slug}`;

    return `
        <a href="${url}" class="battle-card">
            <div class="battle-card-header">
                <div class="battle-card-title">${escapeHtml(battle.useCase)}</div>
                ${winnerTag}
            </div>
            <div class="battle-card-meta">
                <span>Round ${battle.currentRound}/3</span>
                <span>·</span>
                <span>${battle.novaVotes + battle.rexVotes} votes</span>
                <span>·</span>
                <span>${battle.spectatorCount} watching</span>
                <span>·</span>
                <span>${timeAgo}</span>
            </div>
        </a>`;
}

// ─── Loading State ────────────────────────────
function setLoading(loading, btn, btnText, spinner) {
    btn.disabled = loading;
    btnText.style.display = loading ? 'none' : 'inline';
    spinner.style.display = loading ? 'block' : 'none';
}

// ─── Error Handling ───────────────────────────
function showError(message) {
    const errorMsg = document.getElementById('errorMsg');
    if (!errorMsg) return;
    errorMsg.textContent = message;
    errorMsg.style.display = 'block';
}

function hideError() {
    const errorMsg = document.getElementById('errorMsg');
    if (errorMsg) errorMsg.style.display = 'none';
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
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ─── Utility: Format Time Ago ─────────────────
function formatTimeAgo(dateString) {
    if (!dateString) return 'just now';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1)    return 'just now';
    if (diffMins < 60)   return `${diffMins}m ago`;
    if (diffHours < 24)  return `${diffHours}h ago`;
    return `${diffDays}d ago`;
}

// ─── Utility: Escape HTML ─────────────────────
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}