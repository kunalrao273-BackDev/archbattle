// ─────────────────────────────────────────────
// ArchBattle — WebSocket Connection Utility
// ─────────────────────────────────────────────

let stompClient = null;
let wsConnected = false;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

// ─── Connect WebSocket ────────────────────────
function connectWebSocket(battleSlug, onMessageCallback) {
    if (wsConnected) return;

    try {
        const socket = new SockJS('/ws');
        stompClient = Stomp.over(socket);

        stompClient.debug = null;

        stompClient.connect({}, () => {
            wsConnected = true;
            reconnectAttempts = 0;

            stompClient.subscribe(
                `/topic/battle/${battleSlug}`,
                (message) => {
                    try {
                        const event = JSON.parse(message.body);
                        if (onMessageCallback) {
                            onMessageCallback(event);
                        }
                    } catch (err) {
                        console.error('Failed to parse WS message:', err);
                    }
                }
            );

            console.log('WebSocket connected for battle:', battleSlug);

        }, (error) => {
            wsConnected = false;
            console.error('WebSocket error:', error);
            attemptReconnect(battleSlug, onMessageCallback);
        });

    } catch (err) {
        console.error('WebSocket connection failed:', err);
        attemptReconnect(battleSlug, onMessageCallback);
    }
}

// ─── Reconnect Logic ──────────────────────────
function attemptReconnect(battleSlug, onMessageCallback) {
    if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        console.warn('Max reconnect attempts reached.');
        return;
    }

    reconnectAttempts++;
    const delay = reconnectAttempts * 2000;

    console.log(`Reconnecting in ${delay}ms... (attempt ${reconnectAttempts})`);

    setTimeout(() => {
        wsConnected = false;
        connectWebSocket(battleSlug, onMessageCallback);
    }, delay);
}

// ─── Disconnect WebSocket ─────────────────────
function disconnectWebSocket() {
    if (stompClient && wsConnected) {
        stompClient.disconnect(() => {
            wsConnected = false;
            console.log('WebSocket disconnected.');
        });
    }
}

// ─── Disconnect on Page Leave ─────────────────
window.addEventListener('beforeunload', () => {
    disconnectWebSocket();
});