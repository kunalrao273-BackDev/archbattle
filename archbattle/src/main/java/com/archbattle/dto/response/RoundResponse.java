package com.archbattle.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class RoundResponse {

    private Integer roundNumber;
    private String roundStatus;
    private List<MessageResponse> messages;
    private List<DiagramResponse> diagrams;
    private LocalDateTime startedAt;
    private LocalDateTime endsAt;
    private Integer durationSeconds;
}