package com.archbattle.repository;

import com.archbattle.enums.Architect;
import com.archbattle.model.ArchitectureDiagram;
import com.archbattle.model.Battle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ArchitectureDiagramRepository extends JpaRepository<ArchitectureDiagram, Long> {

    List<ArchitectureDiagram> findByBattleOrderByRoundNumberAsc(Battle battle);

    Optional<ArchitectureDiagram> findByBattleAndArchitectAndRoundNumber(
            Battle battle, Architect architect, Integer roundNumber
    );

    List<ArchitectureDiagram> findByBattleAndRoundNumber(
            Battle battle, Integer roundNumber
    );
}