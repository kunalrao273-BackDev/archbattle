package com.archbattle.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class DiagramResponse {

    private Long id;
    private String architect;
    private String mermaidCode;
    private Integer roundNumber;
    private LocalDateTime createdAt;
}