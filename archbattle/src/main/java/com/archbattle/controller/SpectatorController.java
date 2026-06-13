package com.archbattle.controller;

import com.archbattle.dto.response.BattleResponse;
import com.archbattle.model.Battle;
import com.archbattle.service.BattleService;
import com.archbattle.service.SpectatorService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/spectate")
@RequiredArgsConstructor
@Slf4j
public class SpectatorController {

    private final BattleService battleService;
    private final SpectatorService spectatorService;

    @PostMapping("/{slug}/join")
    public ResponseEntity<Map<String, Object>> joinBattle(
            @PathVariable String slug,
            HttpServletRequest httpRequest) {

        Battle battle = battleService.getBattleBySlug(slug);
        String token = spectatorService.joinAsSpectator(battle);
        String baseUrl = getBaseUrl(httpRequest);
        BattleResponse battleResponse = battleService.toBattleResponse(battle, baseUrl);

        return ResponseEntity.ok(Map.of(
                "token", token,
                "battle", battleResponse
        ));
    }

    @PostMapping("/leave")
    public ResponseEntity<Map<String, String>> leaveBattle(
            @RequestParam String token) {

        spectatorService.leaveAsSpectator(token);
        return ResponseEntity.ok(Map.of("message", "Left battle successfully"));
    }

    private String getBaseUrl(HttpServletRequest request) {
        return request.getScheme() + "://" + request.getServerName()
                + ":" + request.getServerPort();
    }
}