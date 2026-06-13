package com.archbattle.controller;

import com.archbattle.dto.request.BattleStartRequest;
import com.archbattle.dto.response.BattleResponse;
import com.archbattle.model.Battle;
import com.archbattle.service.BattleService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/battle")
@RequiredArgsConstructor
@Slf4j
public class BattleController {

    private final BattleService battleService;

    @PostMapping("/start")
    public ResponseEntity<BattleResponse> startBattle(
            @Valid @RequestBody BattleStartRequest request,
            HttpServletRequest httpRequest) {

        Battle battle = battleService.createBattle(request.getUseCase());
        String baseUrl = getBaseUrl(httpRequest);
        BattleResponse response = battleService.toBattleResponse(battle, baseUrl);
        log.info("Battle started: {}", battle.getSlug());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{slug}")
    public ResponseEntity<BattleResponse> getBattle(
            @PathVariable String slug,
            HttpServletRequest httpRequest) {

        Battle battle = battleService.getBattleBySlug(slug);
        String baseUrl = getBaseUrl(httpRequest);
        return ResponseEntity.ok(battleService.toBattleResponse(battle, baseUrl));
    }

    @GetMapping("/all")
    public ResponseEntity<List<BattleResponse>> getAllBattles(
            HttpServletRequest httpRequest) {

        String baseUrl = getBaseUrl(httpRequest);
        return ResponseEntity.ok(battleService.getAllBattles(baseUrl));
    }

    @GetMapping("/completed")
    public ResponseEntity<List<BattleResponse>> getCompletedBattles(
            HttpServletRequest httpRequest) {

        String baseUrl = getBaseUrl(httpRequest);
        return ResponseEntity.ok(battleService.getCompletedBattles(baseUrl));
    }

    private String getBaseUrl(HttpServletRequest request) {
        return request.getScheme() + "://" + request.getServerName()
                + ":" + request.getServerPort();
    }
}