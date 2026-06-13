package com.archbattle.repository;

import com.archbattle.enums.RoundStatus;
import com.archbattle.model.Battle;
import com.archbattle.model.RoundTimer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RoundTimerRepository extends JpaRepository<RoundTimer, Long> {

    Optional<RoundTimer> findByBattleAndRoundNumber(
            Battle battle, Integer roundNumber
    );

    Optional<RoundTimer> findByBattleAndRoundStatus(
            Battle battle, RoundStatus roundStatus
    );

    List<RoundTimer> findByBattleOrderByRoundNumberAsc(Battle battle);
}