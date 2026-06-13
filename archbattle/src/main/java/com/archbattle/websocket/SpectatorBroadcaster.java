package com.archbattle.websocket;

import com.archbattle.dto.response.SpectatorResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class SpectatorBroadcaster {

    private final SimpMessagingTemplate messagingTemplate;

    public void broadcast(String slug, SpectatorResponse response) {
        String destination = "/topic/battle/" + slug;
        messagingTemplate.convertAndSend(destination, response);
        log.debug("Broadcasted event {} to {}", response.getEventType(), destination);
    }

    public void broadcastRoundStarted(String slug, int roundNumber, int spectatorCount) {
        broadcast(slug, SpectatorResponse.builder()
                .eventType("ROUND_STARTED")
                .roundNumber(roundNumber)
                .spectatorCount(spectatorCount)
                .build());
    }

    public void broadcastRoundCompleted(String slug, int roundNumber) {
        broadcast(slug, SpectatorResponse.builder()
                .eventType("ROUND_COMPLETED")
                .roundNumber(roundNumber)
                .build());
    }

    public void broadcastBattleCompleted(String slug, String winner) {
        broadcast(slug, SpectatorResponse.builder()
                .eventType("BATTLE_COMPLETED")
                .battleStatus("COMPLETED")
                .content("Winner: " + winner)
                .build());
    }

    public void broadcastTimerTick(String slug, int roundNumber, long remainingSeconds) {
        broadcast(slug, SpectatorResponse.builder()
                .eventType("TIMER_TICK")
                .roundNumber(roundNumber)
                .content(String.valueOf(remainingSeconds))
                .build());
    }
}