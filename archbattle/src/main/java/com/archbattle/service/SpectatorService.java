package com.archbattle.service;

import com.archbattle.dto.response.SpectatorResponse;
import com.archbattle.model.Battle;
import com.archbattle.model.SpectatorSession;
import com.archbattle.repository.BattleRepository;
import com.archbattle.repository.SpectatorSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class SpectatorService {

    private final SpectatorSessionRepository spectatorSessionRepository;
    private final BattleRepository battleRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public String joinAsSpectator(Battle battle) {
        String token = UUID.randomUUID().toString();
        SpectatorSession session = SpectatorSession.builder()
                .battle(battle)
                .sessionToken(token)
                .build();
        spectatorSessionRepository.save(session);

        long count = spectatorSessionRepository.countByBattle(battle);
        battle.setSpectatorCount((int) count);
        battleRepository.save(battle);

        broadcastSpectatorCount(battle.getSlug(), (int) count);
        log.info("New spectator joined battle: {}", battle.getSlug());
        return token;
    }

    public void leaveAsSpectator(String token) {
        spectatorSessionRepository.findBySessionToken(token).ifPresent(session -> {
            Battle battle = session.getBattle();
            spectatorSessionRepository.deleteBySessionToken(token);

            long count = spectatorSessionRepository.countByBattle(battle);
            battle.setSpectatorCount((int) count);
            battleRepository.save(battle);

            broadcastSpectatorCount(battle.getSlug(), (int) count);
        });
    }

    public void broadcastMessage(String slug, SpectatorResponse response) {
        messagingTemplate.convertAndSend("/topic/battle/" + slug, response);
        log.debug("Broadcast message to battle {}: {}", slug, response.getEventType());
    }

    private void broadcastSpectatorCount(String slug, int count) {
        SpectatorResponse response = SpectatorResponse.builder()
                .eventType("SPECTATOR_COUNT")
                .spectatorCount(count)
                .build();
        messagingTemplate.convertAndSend("/topic/battle/" + slug, response);
    }
}