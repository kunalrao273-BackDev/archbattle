package com.archbattle.dto.response;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class VerdictResponse {

    private String winner;
    private String verdictText;
    private Integer novaScoreScalability;
    private Integer novaScoreCost;
    private Integer novaScoreSimplicity;
    private Integer novaScoreCorrectness;
    private Integer rexScoreScalability;
    private Integer rexScoreCost;
    private Integer rexScoreSimplicity;
    private Integer rexScoreCorrectness;
    private Integer novaTotalScore;
    private Integer rexTotalScore;
}