package com.archbattle.controller;

import com.archbattle.dto.response.RoundResponse;
import com.archbattle.model.Battle;
import com.archbattle.service.BattleService;
import com.archbattle.service.RoundService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/battle")
@RequiredArgsConstructor
@Slf4j
public class RoundController {

    private final BattleService battleService;
    private final RoundService roundService;

    @PostMapping("/{slug}/next-round")
    public ResponseEntity<RoundResponse> nextRound(
            @PathVariable String slug) {

        Battle battle = battleService.getBattleBySlug(slug);
        RoundResponse response = roundService.executeRound(battle);
        log.info("Round {} executed for battle {}", response.getRoundNumber(), slug);
        return ResponseEntity.ok(response);
    }
}