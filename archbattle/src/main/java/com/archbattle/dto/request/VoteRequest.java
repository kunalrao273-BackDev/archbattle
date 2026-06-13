package com.archbattle.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VoteRequest {

    @NotBlank(message = "Choice cannot be empty")
    private String choice;
}