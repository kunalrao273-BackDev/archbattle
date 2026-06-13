package com.archbattle.repository;

import com.archbattle.enums.Architect;
import com.archbattle.model.Battle;
import com.archbattle.model.BattleMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BattleMessageRepository extends JpaRepository<BattleMessage, Long> {

    List<BattleMessage> findByBattleOrderByCreatedAtAsc(Battle battle);

    List<BattleMessage> findByBattleAndRoundNumberOrderByCreatedAtAsc(
            Battle battle, Integer roundNumber
    );

    List<BattleMessage> findByBattleAndSenderOrderByCreatedAtAsc(
            Battle battle, Architect sender
    );
}