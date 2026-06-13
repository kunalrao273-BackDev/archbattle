package com.archbattle.websocket;

import com.archbattle.service.SpectatorService;
import com.archbattle.repository.BattleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
@RequiredArgsConstructor
@Slf4j
public class BattleWebSocketHandler {

    private final SpectatorService spectatorService;
    private final BattleRepository battleRepository;

    @EventListener
    public void handleWebSocketConnectListener(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        String sessionId = accessor.getSessionId();
        log.info("New WebSocket connection: {}", sessionId);
    }

    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        String sessionId = accessor.getSessionId();

        if (accessor.getSessionAttributes() != null) {
            String token = (String) accessor.getSessionAttributes().get("spectatorToken");
            if (token != null) {
                spectatorService.leaveAsSpectator(token);
                log.info("Spectator left. Session: {}", sessionId);
            }
        }

        log.info("WebSocket disconnected: {}", sessionId);
    }
}