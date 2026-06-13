package com.archbattle.controller;

import com.archbattle.model.Battle;
import com.archbattle.service.BattleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
@RequiredArgsConstructor
@Slf4j
public class PageController {

    private final BattleService battleService;

    @GetMapping("/")
    public String index() {
        return "forward:/index.html";
    }

    @GetMapping("/battle/{slug}")
    public String battlePage(@PathVariable String slug) {
        Battle battle = battleService.getBattleBySlug(slug);
        log.info("Serving battle page for slug: {}", battle.getSlug());
        return "forward:/battle.html";
    }

    @GetMapping("/spectate/{slug}")
    public String spectatePage(@PathVariable String slug) {
        return "forward:/spectate.html";
    }

    @GetMapping("/history")
    public String historyPage() {
        return "forward:/history.html";
    }

    @GetMapping("/verdict/{slug}")
    public String verdictPage(@PathVariable String slug) {
        return "forward:/verdict.html";
    }
}