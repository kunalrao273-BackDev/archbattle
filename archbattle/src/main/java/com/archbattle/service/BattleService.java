package com.archbattle.service;

import com.archbattle.dto.response.BattleResponse;
import com.archbattle.dto.response.DiagramResponse;
import com.archbattle.dto.response.MessageResponse;
import com.archbattle.enums.BattleStatus;
import com.archbattle.exception.BattleNotFoundException;
import com.archbattle.model.Battle;
import com.archbattle.model.BattleMessage;
import com.archbattle.repository.BattleMessageRepository;
import com.archbattle.repository.BattleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BattleService {

    private final BattleRepository battleRepository;
    private final BattleMessageRepository messageRepository;
    private final SlugService slugService;
    private final DiagramService diagramService;

    @Transactional
    public Battle createBattle(String useCase) {
        String slug = slugService.generateSlug(useCase);
        Battle battle = Battle.builder()
                .slug(slug)
                .useCase(useCase)
                .status(BattleStatus.WAITING)
                .build();
        Battle saved = battleRepository.save(battle);
        log.info("Battle created with slug: {}", slug);
        return saved;
    }

    public Battle getBattleBySlug(String slug) {
        return battleRepository.findBySlug(slug)
                .orElseThrow(() -> new BattleNotFoundException(slug));
    }

    public BattleResponse toBattleResponse(Battle battle, String baseUrl) {
        List<MessageResponse> messages = messageRepository
                .findByBattleOrderByCreatedAtAsc(battle)
                .stream()
                .map(this::toMessageResponse)
                .collect(Collectors.toList());

        List<DiagramResponse> diagrams = diagramService
                .getDiagramsForBattle(battle);

        return BattleResponse.builder()
                .id(battle.getId().toString())
                .slug(battle.getSlug())
                .useCase(battle.getUseCase())
                .status(battle.getStatus().name())
                .winner(battle.getWinner())
                .currentRound(battle.getCurrentRound())
                .novaVotes(battle.getNovaVotes())
                .rexVotes(battle.getRexVotes())
                .novaRageLevel(battle.getNovaRageLevel())
                .rexRageLevel(battle.getRexRageLevel())
                .spectatorCount(battle.getSpectatorCount())
                .shareUrl(baseUrl + "/battle/" + battle.getSlug())
                .createdAt(battle.getCreatedAt())
                .completedAt(battle.getCompletedAt())
                .messages(messages)
                .diagrams(diagrams)
                .build();
    }

    public List<BattleResponse> getAllBattles(String baseUrl) {
        return battleRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(b -> toBattleResponse(b, baseUrl))
                .collect(Collectors.toList());
    }

    public List<BattleResponse> getCompletedBattles(String baseUrl) {
        return battleRepository.findCompletedBattlesOrderByLatest()
                .stream()
                .map(b -> toBattleResponse(b, baseUrl))
                .collect(Collectors.toList());
    }

    private MessageResponse toMessageResponse(BattleMessage m) {
        return MessageResponse.builder()
                .id(m.getId())
                .sender(m.getSender().name())
                .messageType(m.getMessageType().name())
                .content(m.getContent())
                .roundNumber(m.getRoundNumber())
                .createdAt(m.getCreatedAt())
                .build();
    }
}