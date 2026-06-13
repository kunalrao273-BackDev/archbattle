package com.archbattle.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class BossAnswerResponse {

    private Long id;
    private String question;
    private String target;
    private String answer;
    private Integer roundNumber;
    private LocalDateTime createdAt;
}