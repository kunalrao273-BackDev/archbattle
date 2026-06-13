package com.archbattle.controller;

import com.archbattle.dto.request.BossQuestionRequest;
import com.archbattle.dto.response.BossAnswerResponse;
import com.archbattle.model.Battle;
import com.archbattle.service.BattleService;
import com.archbattle.service.BossService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/battle")
@RequiredArgsConstructor
@Slf4j
public class BossController {

    private final BattleService battleService;
    private final BossService bossService;

    @PostMapping("/{slug}/boss-question")
    public ResponseEntity<BossAnswerResponse> askQuestion(
            @PathVariable String slug,
            @Valid @RequestBody BossQuestionRequest request) {

        Battle battle = battleService.getBattleBySlug(slug);
        BossAnswerResponse response = bossService.askQuestion(
                battle, request.getQuestion(), request.getTarget());
        return ResponseEntity.ok(response);
    }
}