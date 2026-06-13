package com.archbattle.service;

import com.archbattle.dto.response.BossAnswerResponse;
import com.archbattle.dto.response.SpectatorResponse;
import com.archbattle.enums.Architect;
import com.archbattle.enums.BattleStatus;
import com.archbattle.exception.BattleAlreadyCompletedException;
import com.archbattle.exception.InvalidTargetException;
import com.archbattle.model.Battle;
import com.archbattle.model.BossQuestion;
import com.archbattle.repository.BossQuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.archbattle.repository.BattleMessageRepository;
import com.archbattle.model.BattleMessage;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class BossService {

    private final NovaService novaService;
    private final RexService rexService;
    private final BossQuestionRepository bossQuestionRepository;
    private final SpectatorService spectatorService;
    private final BattleMessageRepository battleMessageRepository;

    @Transactional
    public BossAnswerResponse askQuestion(Battle battle, String question, String target) {
        if (battle.getStatus() == BattleStatus.COMPLETED) {
            throw new BattleAlreadyCompletedException(battle.getSlug());
        }

        Architect targetArchitect = parseTarget(target);

        spectatorService.broadcastMessage(battle.getSlug(),
                SpectatorResponse.builder()
                        .eventType("BOSS_QUESTION")
                        .sender("BOSS")
                        .content("BOSS asks " + target + ": " + question)
                        .roundNumber(battle.getCurrentRound())
                        .battleStatus(battle.getStatus().name())
                        .build());

        String answer = generateAnswer(battle, question, targetArchitect);

        BossQuestion bossQuestion = BossQuestion.builder()
                .battle(battle)
                .question(question)
                .target(targetArchitect)
                .answer(answer)
                .roundNumber(battle.getCurrentRound())
                .build();
        bossQuestionRepository.save(bossQuestion);

        spectatorService.broadcastMessage(battle.getSlug(),
                SpectatorResponse.builder()
                        .eventType("BOSS_ANSWER")
                        .sender(target.toUpperCase())
                        .content(answer)
                        .roundNumber(battle.getCurrentRound())
                        .battleStatus(battle.getStatus().name())
                        .build());

        log.info("BOSS asked {} in battle {}: {}", target, battle.getSlug(), question);

        return BossAnswerResponse.builder()
                .id(bossQuestion.getId())
                .question(question)
                .target(target.toUpperCase())
                .answer(answer)
                .roundNumber(battle.getCurrentRound())
                .createdAt(bossQuestion.getCreatedAt())
                .build();
    }

  /*  private String generateAnswer(Battle battle, String question, Architect target) {
        if (target == Architect.NOVA) {
            return novaService.answerBossQuestion(
                    battle.getUseCase(), question, battle.getNovaRageLevel());
        } else {
            return rexService.answerBossQuestion(
                    battle.getUseCase(), question, battle.getRexRageLevel());
        }
    }

   */

    private String generateAnswer(Battle battle, String question, Architect target) {
        List<BattleMessage> history = battleMessageRepository
                .findByBattleOrderByCreatedAtAsc(battle);

        String conversationContext = history.stream()
                .filter(m -> m.getSender() == target ||
                        m.getSender() == Architect.BOSS)
                .map(m -> m.getSender().name() + ": " + m.getContent())
                .collect(Collectors.joining("\n\n"));

        String enrichedQuestion = String.format(
                "Previous conversation context:\n%s\n\n" +
                        "BOSS now asks you specifically: %s\n\n" +
                        "Give a DIFFERENT and MORE SPECIFIC answer than anything you said before. " +
                        "Reference specific technical details from the conversation above.",
                conversationContext.isEmpty()
                        ? "No previous context yet." : conversationContext,
                question
        );

        if (target == Architect.NOVA) {
            return novaService.answerBossQuestion(
                    battle.getUseCase(), enrichedQuestion, battle.getNovaRageLevel());
        } else {
            return rexService.answerBossQuestion(
                    battle.getUseCase(), enrichedQuestion, battle.getRexRageLevel());
        }
    }

    private Architect parseTarget(String target) {
        try {
            Architect architect = Architect.valueOf(target.toUpperCase());
            if (architect != Architect.NOVA && architect != Architect.REX) {
                throw new InvalidTargetException(target);
            }
            return architect;
        } catch (IllegalArgumentException e) {
            throw new InvalidTargetException(target);
        }
    }
}