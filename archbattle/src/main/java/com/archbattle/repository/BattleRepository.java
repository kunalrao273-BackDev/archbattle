package com.archbattle.repository;

import com.archbattle.enums.BattleStatus;
import com.archbattle.model.Battle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BattleRepository extends JpaRepository<Battle, UUID> {

    Optional<Battle> findBySlug(String slug);

    List<Battle> findByStatusOrderByCreatedAtDesc(BattleStatus status);

    List<Battle> findAllByOrderByCreatedAtDesc();

    @Query("SELECT b FROM Battle b WHERE b.status = 'COMPLETED' ORDER BY b.completedAt DESC")
    List<Battle> findCompletedBattlesOrderByLatest();

    boolean existsBySlug(String slug);
}