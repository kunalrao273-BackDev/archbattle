package com.archbattle.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BossQuestionRequest {

    @NotBlank(message = "Question cannot be empty")
    private String question;

    @NotBlank(message = "Target cannot be empty")
    private String target;
}