package com.archbattle.repository;

import com.archbattle.model.Battle;
import com.archbattle.model.Vote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {

    Optional<Vote> findByBattleAndVoterIp(Battle battle, String voterIp);

    boolean existsByBattleAndVoterIp(Battle battle, String voterIp);

    long countByBattleAndChoice(Battle battle, String choice);
}