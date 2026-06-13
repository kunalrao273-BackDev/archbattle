package com.archbattle.controller;

import com.archbattle.dto.request.VoteRequest;
import com.archbattle.service.VoteService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/battle")
@RequiredArgsConstructor
@Slf4j
public class VoteController {

    private final VoteService voteService;

    @PostMapping("/{slug}/vote")
    public ResponseEntity<Map<String, String>> castVote(
            @PathVariable String slug,
            @Valid @RequestBody VoteRequest request,
            HttpServletRequest httpRequest) {

        String voterIp = getClientIp(httpRequest);
        voteService.castVote(slug, request.getChoice(), voterIp);
        return ResponseEntity.ok(Map.of(
                "message", "Vote cast successfully for " + request.getChoice(),
                "choice", request.getChoice()
        ));
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty()) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
}