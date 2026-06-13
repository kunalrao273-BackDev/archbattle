package com.archbattle.repository;

import com.archbattle.model.Battle;
import com.archbattle.model.BossQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BossQuestionRepository extends JpaRepository<BossQuestion, Long> {

    List<BossQuestion> findByBattleOrderByCreatedAtAsc(Battle battle);

    List<BossQuestion> findByBattleAndRoundNumber(
            Battle battle, Integer roundNumber
    );
}