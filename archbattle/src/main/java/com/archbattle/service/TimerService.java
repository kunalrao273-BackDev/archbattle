package com.archbattle.service;

import com.archbattle.dto.response.SpectatorResponse;
import com.archbattle.enums.RoundStatus;
import com.archbattle.model.Battle;
import com.archbattle.model.RoundTimer;
import com.archbattle.repository.RoundTimerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class TimerService {

    private final RoundTimerRepository roundTimerRepository;
    private final SpectatorService spectatorService;

    @Value("${battle.round.duration.seconds}")
    private Integer roundDurationSeconds;

    @Transactional
    public RoundTimer startTimer(Battle battle, Integer roundNumber) {
        Optional<RoundTimer> existing = roundTimerRepository
                .findByBattleAndRoundNumber(battle, roundNumber);

        if (existing.isPresent()) {
            return existing.get();
        }

        LocalDateTime now = LocalDateTime.now();
        RoundTimer timer = RoundTimer.builder()
                .battle(battle)
                .roundNumber(roundNumber)
                .roundStatus(RoundStatus.ACTIVE)
                .startedAt(now)
                .endsAt(now.plusSeconds(roundDurationSeconds))
                .durationSeconds(roundDurationSeconds)
                .build();

        RoundTimer saved = roundTimerRepository.save(timer);

        spectatorService.broadcastMessage(battle.getSlug(),
                SpectatorResponse.builder()
                        .eventType("TIMER_STARTED")
                        .roundNumber(roundNumber)
                        .content(String.valueOf(roundDurationSeconds))
                        .battleStatus(battle.getStatus().name())
                        .build());

        log.info("Timer started for battle {} round {}", battle.getSlug(), roundNumber);
        return saved;
    }

    @Transactional
    public void completeTimer(Battle battle, Integer roundNumber) {
        roundTimerRepository.findByBattleAndRoundNumber(battle, roundNumber)
                .ifPresent(timer -> {
                    timer.setRoundStatus(RoundStatus.COMPLETED);
                    timer.setCompletedAt(LocalDateTime.now());
                    roundTimerRepository.save(timer);

                    spectatorService.broadcastMessage(battle.getSlug(),
                            SpectatorResponse.builder()
                                    .eventType("TIMER_COMPLETED")
                                    .roundNumber(roundNumber)
                                    .battleStatus(battle.getStatus().name())
                                    .build());

                    log.info("Timer completed for battle {} round {}",
                            battle.getSlug(), roundNumber);
                });
    }

    @Transactional
    public void expireTimer(Battle battle, Integer roundNumber) {
        roundTimerRepository.findByBattleAndRoundNumber(battle, roundNumber)
                .ifPresent(timer -> {
                    timer.setRoundStatus(RoundStatus.TIMER_EXPIRED);
                    timer.setCompletedAt(LocalDateTime.now());
                    roundTimerRepository.save(timer);

                    spectatorService.broadcastMessage(battle.getSlug(),
                            SpectatorResponse.builder()
                                    .eventType("TIMER_EXPIRED")
                                    .roundNumber(roundNumber)
                                    .battleStatus(battle.getStatus().name())
                                    .build());

                    log.info("Timer expired for battle {} round {}",
                            battle.getSlug(), roundNumber);
                });
    }

    public long getRemainingSeconds(Battle battle, Integer roundNumber) {
        return roundTimerRepository.findByBattleAndRoundNumber(battle, roundNumber)
                .map(timer -> {
                    if (timer.getRoundStatus() != RoundStatus.ACTIVE) return 0L;
                    long remaining = java.time.Duration.between(
                            LocalDateTime.now(), timer.getEndsAt()).getSeconds();
                    return Math.max(0L, remaining);
                })
                .orElse(0L);
    }
}