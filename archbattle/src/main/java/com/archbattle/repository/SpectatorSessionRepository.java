package com.archbattle.repository;

import com.archbattle.model.Battle;
import com.archbattle.model.SpectatorSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SpectatorSessionRepository extends JpaRepository<SpectatorSession, Long> {

    Optional<SpectatorSession> findBySessionToken(String sessionToken);

    List<SpectatorSession> findByBattle(Battle battle);

    long countByBattle(Battle battle);

    void deleteBySessionToken(String sessionToken);
}