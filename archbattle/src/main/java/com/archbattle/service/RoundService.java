package com.archbattle.service;

import com.archbattle.dto.response.DiagramResponse;
import com.archbattle.dto.response.RoundResponse;
import com.archbattle.dto.response.SpectatorResponse;
import com.archbattle.enums.Architect;
import com.archbattle.enums.BattleStatus;
import com.archbattle.model.ArchitectureDiagram;
import com.archbattle.dto.response.DiagramResponse;
import com.archbattle.enums.MessageType;
import com.archbattle.enums.RoundStatus;
import com.archbattle.exception.BattleAlreadyCompletedException;
import com.archbattle.model.Battle;
import com.archbattle.model.BattleMessage;
import com.archbattle.model.RoundTimer;
import com.archbattle.repository.BattleMessageRepository;
import com.archbattle.repository.BattleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoundService {

    private final NovaService novaService;
    private final RexService rexService;
    private final DiagramService diagramService;
    private final TimerService timerService;
    private final SpectatorService spectatorService;
    private final BattleMessageRepository messageRepository;
    private final BattleRepository battleRepository;

    @Value("${battle.max.rounds}")
    private Integer maxRounds;

    @Transactional
    public RoundResponse executeRound(Battle battle) {
        if (battle.getStatus() == BattleStatus.COMPLETED) {
            throw new BattleAlreadyCompletedException(battle.getSlug());
        }

        int roundNumber = battle.getCurrentRound() + 1;
        battle.setCurrentRound(roundNumber);
        battle.setStatus(BattleStatus.IN_PROGRESS);

        increaseRageLevels(battle, roundNumber);
        battleRepository.save(battle);

        RoundTimer timer = timerService.startTimer(battle, roundNumber);

        broadcastRoundStart(battle, roundNumber);

        String novaResponse = generateNovaResponse(battle, roundNumber);
        BattleMessage novaMessage = saveMessage(battle, Architect.NOVA,
                getMessageType(roundNumber), novaResponse, roundNumber);






        String novaDiagramCode = diagramService.extractMermaidCode(novaResponse);
        String novaArgument    = diagramService.extractArgument(novaResponse);
        ArchitectureDiagram novaDiagram = diagramService.saveDiagram(
                battle, Architect.NOVA, novaDiagramCode, roundNumber);
        String novaFinalDiagram = novaDiagram != null
                ? novaDiagram.getMermaidCode() : null;

        broadcastMessage(battle, "NOVA", novaArgument, novaFinalDiagram, roundNumber);

        String rexResponse  = generateRexResponse(battle, novaArgument, roundNumber);
        BattleMessage rexMessage = saveMessage(battle, Architect.REX,
                getMessageType(roundNumber), rexResponse, roundNumber);

        String rexDiagramCode = diagramService.extractMermaidCode(rexResponse);
        String rexArgument    = diagramService.extractArgument(rexResponse);
        ArchitectureDiagram rexDiagram = diagramService.saveDiagram(
                battle, Architect.REX, rexDiagramCode, roundNumber);
        String rexFinalDiagram = rexDiagram != null
                ? rexDiagram.getMermaidCode() : null;

        broadcastMessage(battle, "REX", rexArgument, rexFinalDiagram, roundNumber);





        timerService.completeTimer(battle, roundNumber);

        List<DiagramResponse> diagrams = diagramService
                .getDiagramsForRound(battle, roundNumber);

        return RoundResponse.builder()
                .roundNumber(roundNumber)
                .roundStatus(RoundStatus.COMPLETED.name())
                .messages(List.of(
                        toMessageResponse(novaMessage),
                        toMessageResponse(rexMessage)))
                .diagrams(diagrams)
                .startedAt(timer.getStartedAt())
                .endsAt(timer.getEndsAt())
                .durationSeconds(timer.getDurationSeconds())
                .build();
    }

    private String generateNovaResponse(Battle battle, int roundNumber) {
        if (roundNumber == 1) {
            return novaService.propose(battle.getUseCase(), battle.getNovaRageLevel());
        }
        String lastRexMessage = getLastMessage(battle, Architect.REX, roundNumber - 1);
        String previousRounds = getPreviousRoundsContext(battle, roundNumber);
        return novaService.attack(
                battle.getUseCase() + "\n\nPrevious rounds context:\n" + previousRounds,
                lastRexMessage, battle.getNovaRageLevel());
    }

    private String generateRexResponse(Battle battle, String novaArgument, int roundNumber) {
        if (roundNumber == 1) {
            return rexService.propose(battle.getUseCase(), battle.getRexRageLevel());
        }
        String previousRounds = getPreviousRoundsContext(battle, roundNumber);
        return rexService.defend(
                battle.getUseCase() + "\n\nPrevious rounds context:\n" + previousRounds,
                novaArgument, battle.getRexRageLevel());
    }

    private String getLastMessage(Battle battle, Architect architect, int roundNumber) {
        return messageRepository
                .findByBattleAndRoundNumberOrderByCreatedAtAsc(battle, roundNumber)
                .stream()
                .filter(m -> m.getSender() == architect)
                .map(BattleMessage::getContent)
                .findFirst()
                .orElse("");
    }

    private void increaseRageLevels(Battle battle, int roundNumber) {
        int rage = Math.min(roundNumber + 1, 5);
        battle.setNovaRageLevel(rage);
        battle.setRexRageLevel(rage);
    }

    private MessageType getMessageType(int roundNumber) {
        if (roundNumber == 1) return MessageType.PROPOSAL;
        if (roundNumber == maxRounds) return MessageType.DEFENSE;
        return MessageType.ATTACK;
    }

    private BattleMessage saveMessage(Battle battle, Architect sender,
                                      MessageType type, String content, int round) {
        BattleMessage message = BattleMessage.builder()
                .battle(battle)
                .sender(sender)
                .messageType(type)
                .content(content)
                .roundNumber(round)
                .build();
        return messageRepository.save(message);
    }

    private void broadcastRoundStart(Battle battle, int roundNumber) {
        spectatorService.broadcastMessage(battle.getSlug(),
                SpectatorResponse.builder()
                        .eventType("ROUND_STARTED")
                        .roundNumber(roundNumber)
                        .battleStatus(battle.getStatus().name())
                        .spectatorCount(battle.getSpectatorCount())
                        .build());
    }

    private void broadcastMessage(Battle battle, String sender,
                                  String content, String mermaidCode, int round) {
        spectatorService.broadcastMessage(battle.getSlug(),
                SpectatorResponse.builder()
                        .eventType("NEW_MESSAGE")
                        .sender(sender)
                        .content(content)
                        .mermaidCode(mermaidCode != null ? mermaidCode : "")
                        .roundNumber(round)
                        .battleStatus(battle.getStatus().name())
                        .build());
    }

    private String getPreviousRoundsContext(Battle battle, int currentRound) {
        return messageRepository
                .findByBattleOrderByCreatedAtAsc(battle)
                .stream()
                .filter(m -> m.getRoundNumber() < currentRound
                        && m.getRoundNumber() >= currentRound - 1)
                .map(m -> {
                    String content = m.getContent();

                    content = content.replaceAll(
                            "(?s)\\[DIAGRAM\\].*?\\[/DIAGRAM\\]", "");
                    content = content.replaceAll(
                            "(?s)graph\\s+(TD|LR|TB|RL).*", "");
                    content = content.replaceAll(
                            "(?s)```mermaid.*?```", "");
                    content = content.trim();

                    if (content.length() > 150) {
                        content = content.substring(0, 150) + "...";
                    }

                    return String.format("%s: %s",
                            m.getSender().name(), content);
                })
                .filter(s -> !s.isBlank())
                .collect(java.util.stream.Collectors.joining("\n"));
    }

    private com.archbattle.dto.response.MessageResponse toMessageResponse(BattleMessage m) {
        return com.archbattle.dto.response.MessageResponse.builder()
                .id(m.getId())
                .sender(m.getSender().name())
                .messageType(m.getMessageType().name())
                .content(m.getContent())
                .roundNumber(m.getRoundNumber())
                .createdAt(m.getCreatedAt())
                .build();
    }
}