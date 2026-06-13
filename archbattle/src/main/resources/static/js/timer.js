// ─────────────────────────────────────────────
// ArchBattle — Round Timer Logic
// ─────────────────────────────────────────────

let timerInterval = null;
let remainingSeconds = 0;

// ─── Start Countdown ──────────────────────────
function startCountdown(durationSeconds) {
    stopCountdown();
    remainingSeconds = durationSeconds;
    updateTimerDisplay(remainingSeconds);

    timerInterval = setInterval(() => {
        remainingSeconds--;

        if (remainingSeconds <= 0) {
            remainingSeconds = 0;
            updateTimerDisplay(0);
            stopCountdown();
            onTimerExpired();
            return;
        }

        updateTimerDisplay(remainingSeconds);
        updateTimerColor(remainingSeconds, durationSeconds);

    }, 1000);
}

// ─── Stop Countdown ───────────────────────────
function stopCountdown() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

// ─── Update Timer Display ─────────────────────
function updateTimerDisplay(seconds) {
    const el = document.getElementById('timerValue');
    if (!el) return;

    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// ─── Update Timer Color ───────────────────────
function updateTimerColor(remaining, total) {
    const el = document.getElementById('timerValue');
    if (!el) return;

    const percentage = remaining / total;

    if (percentage > 0.5) {
        el.style.color = 'var(--nova-primary)';
    } else if (percentage > 0.25) {
        el.style.color = 'var(--warning)';
    } else {
        el.style.color = 'var(--danger)';
        el.style.animation = 'pulse 0.8s infinite';
    }
}

// ─── On Timer Expired ─────────────────────────
function onTimerExpired() {
    const el = document.getElementById('timerValue');
    if (el) {
        el.textContent = '00:00';
        el.style.color = 'var(--danger)';
    }
    showToast('Round time expired!', 'info');
}

// ─── Reset Timer Display ──────────────────────
function resetTimer() {
    stopCountdown();
    const el = document.getElementById('timerValue');
    if (el) {
        el.textContent = '--:--';
        el.style.color = 'var(--nova-primary)';
        el.style.animation = 'none';
    }
}