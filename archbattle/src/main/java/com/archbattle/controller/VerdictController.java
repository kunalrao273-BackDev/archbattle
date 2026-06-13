package com.archbattle.controller;

import com.archbattle.dto.response.VerdictResponse;
import com.archbattle.model.Battle;
import com.archbattle.service.BattleService;
import com.archbattle.service.VerdictService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/battle")
@RequiredArgsConstructor
@Slf4j
public class VerdictController {

    private final BattleService battleService;
    private final VerdictService verdictService;

    @PostMapping("/{slug}/verdict")
    public ResponseEntity<VerdictResponse> deliverVerdict(
            @PathVariable String slug) {

        Battle battle = battleService.getBattleBySlug(slug);
        VerdictResponse response = verdictService.deliverVerdict(battle);
        log.info("Verdict delivered for battle: {}", slug);
        return ResponseEntity.ok(response);
    }
}