package com.archbattle.dto.response;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class MessageResponse {

    private Long id;
    private String sender;
    private String messageType;
    private String content;
    private Integer roundNumber;
    private LocalDateTime createdAt;
}