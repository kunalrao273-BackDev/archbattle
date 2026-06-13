package com.archbattle.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SpectatorResponse {

    private String eventType;
    private String sender;
    private String content;
    private String mermaidCode;
    private Integer roundNumber;
    private Integer spectatorCount;
    private String battleStatus;
}