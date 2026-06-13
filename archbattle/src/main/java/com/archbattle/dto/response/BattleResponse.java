package com.archbattle.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class BattleResponse {

    private String id;
    private String slug;
    private String useCase;
    private String status;
    private String winner;
    private Integer currentRound;
    private Integer novaVotes;
    private Integer rexVotes;
    private Integer novaRageLevel;
    private Integer rexRageLevel;
    private Integer spectatorCount;
    private String shareUrl;
    private LocalDateTime createdAt;
    private LocalDateTime completedAt;
    private List<MessageResponse> messages;
    private List<DiagramResponse> diagrams;
    private VerdictResponse verdict;
}