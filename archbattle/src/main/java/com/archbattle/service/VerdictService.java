package com.archbattle.service;

import com.archbattle.dto.response.SpectatorResponse;
import com.archbattle.dto.response.VerdictResponse;
import com.archbattle.enums.Architect;
import com.archbattle.enums.BattleStatus;
import com.archbattle.enums.MessageType;
import com.archbattle.model.Battle;
import com.archbattle.model.BattleMessage;
import com.archbattle.repository.BattleMessageRepository;
import com.archbattle.repository.BattleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class VerdictService {

    private final AxiomService axiomService;
    private final BattleRepository battleRepository;
    private final BattleMessageRepository messageRepository;
    private final SpectatorService spectatorService;

    @Transactional
    public VerdictResponse deliverVerdict(Battle battle) {
        log.info("AXIOM delivering verdict for battle: {}", battle.getSlug());

        List<BattleMessage> allMessages = messageRepository
                .findByBattleOrderByCreatedAtAsc(battle);

        String transcript = buildTranscript(allMessages);
        String axiomResponse = axiomService.deliverVerdict(battle.getUseCase(), transcript);
        VerdictResponse verdict = axiomService.parseVerdict(axiomResponse);

        BattleMessage verdictMessage = BattleMessage.builder()
                .battle(battle)
                .sender(Architect.AXIOM)
                .messageType(MessageType.VERDICT)
                .content(axiomResponse)
                .roundNumber(battle.getCurrentRound())
                .build();
        messageRepository.save(verdictMessage);

        battle.setWinner(verdict.getWinner());
        battle.setJudgeVerdict(verdict.getVerdictText());
        battle.setStatus(BattleStatus.COMPLETED);
        battle.setCompletedAt(LocalDateTime.now());
        battleRepository.save(battle);

        spectatorService.broadcastMessage(battle.getSlug(),
                SpectatorResponse.builder()
                        .eventType("VERDICT")
                        .sender("AXIOM")
                        .content(axiomResponse)
                        .battleStatus("COMPLETED")
                        .roundNumber(battle.getCurrentRound())
                        .build());

        log.info("Battle {} completed. Winner: {}", battle.getSlug(), verdict.getWinner());
        return verdict;
    }

    private String buildTranscript(List<BattleMessage> messages) {
        return messages.stream()
                .map(m -> String.format("[Round %d] %s (%s): %s",
                        m.getRoundNumber(),
                        m.getSender().name(),
                        m.getMessageType().name(),
                        m.getContent()))
                .collect(Collectors.joining("\n\n"));
    }
}