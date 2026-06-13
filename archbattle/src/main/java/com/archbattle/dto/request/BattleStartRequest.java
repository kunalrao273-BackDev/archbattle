package com.archbattle.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class BattleStartRequest {

    @NotBlank(message = "Use case cannot be empty")
    @Size(min = 5, max = 300, message = "Use case must be between 5 and 300 characters")
    private String useCase;
}