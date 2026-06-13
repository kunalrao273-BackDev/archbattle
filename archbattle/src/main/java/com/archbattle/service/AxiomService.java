package com.archbattle.service;

import com.archbattle.dto.response.VerdictResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AxiomService {

    private final GroqService groqService;

    @Value("${ai.axiom.temperature}")
    private double temperature;

    private static final String AXIOM_SYSTEM_PROMPT = """
            You are AXIOM, a cold, precise, and ruthless engineering judge.
            You evaluate architecture debates with no emotion and pure logic.
            You score architects on: Scalability, Cost, Simplicity, Correctness.
            Each category scored 0-10. You declare a winner based on total score.
            You occasionally interrupt mid-debate if someone says something factually wrong.
            When giving final verdict, always use this exact format:
            NOVA_SCALABILITY: X
            NOVA_COST: X
            NOVA_SIMPLICITY: X
            NOVA_CORRECTNESS: X
            REX_SCALABILITY: X
            REX_COST: X
            REX_SIMPLICITY: X
            REX_CORRECTNESS: X
            WINNER: NOVA or REX or DRAW
            VERDICT: your detailed verdict explanation here
            """;

    public String deliverVerdict(String useCase, String fullDebateTranscript) {
        String userMessage = String.format(
                "The use case was: %s.\n\n" +
                        "Here is the complete debate transcript between NOVA and REX:\n%s\n\n" +
                        "Based on EVERYTHING argued above, deliver your cold precise verdict. " +
                        "Be specific about which technical arguments were strongest. " +
                        "Reference actual technology choices made by each architect. " +
                        "Do NOT give generic scores — justify each score with specific reasons from the debate.",
                useCase, fullDebateTranscript
        );
        log.info("AXIOM delivering verdict for use case: {}", useCase);
        return groqService.chat(AXIOM_SYSTEM_PROMPT, userMessage, temperature);
    }

    public String interrupt(String useCase, String incorrectStatement, String speaker) {
        String userMessage = String.format(
                "The use case is: %s. " +
                        "%s just said something factually incorrect: %s. " +
                        "Interrupt and correct this statement coldly and precisely.",
                useCase, speaker, incorrectStatement
        );
        log.info("AXIOM interrupting {} for incorrect statement", speaker);
        return groqService.chat(AXIOM_SYSTEM_PROMPT, userMessage, temperature);
    }

    public VerdictResponse parseVerdict(String axiomResponse) {
        VerdictResponse.VerdictResponseBuilder builder = VerdictResponse.builder();
        try {
            builder.novaScoreScalability(extractScore(axiomResponse, "NOVA_SCALABILITY"));
            builder.novaScoreCost(extractScore(axiomResponse, "NOVA_COST"));
            builder.novaScoreSimplicity(extractScore(axiomResponse, "NOVA_SIMPLICITY"));
            builder.novaScoreCorrectness(extractScore(axiomResponse, "NOVA_CORRECTNESS"));
            builder.rexScoreScalability(extractScore(axiomResponse, "REX_SCALABILITY"));
            builder.rexScoreCost(extractScore(axiomResponse, "REX_COST"));
            builder.rexScoreSimplicity(extractScore(axiomResponse, "REX_SIMPLICITY"));
            builder.rexScoreCorrectness(extractScore(axiomResponse, "REX_CORRECTNESS"));

            int novaTotal = extractScore(axiomResponse, "NOVA_SCALABILITY") +
                    extractScore(axiomResponse, "NOVA_COST") +
                    extractScore(axiomResponse, "NOVA_SIMPLICITY") +
                    extractScore(axiomResponse, "NOVA_CORRECTNESS");

            int rexTotal = extractScore(axiomResponse, "REX_SCALABILITY") +
                    extractScore(axiomResponse, "REX_COST") +
                    extractScore(axiomResponse, "REX_SIMPLICITY") +
                    extractScore(axiomResponse, "REX_CORRECTNESS");

            builder.novaTotalScore(novaTotal);
            builder.rexTotalScore(rexTotal);

            String winner = extractField(axiomResponse, "WINNER");
            String verdict = extractField(axiomResponse, "VERDICT");

            builder.winner(winner);
            builder.verdictText(verdict);

        } catch (Exception e) {
            log.error("Error parsing AXIOM verdict: {}", e.getMessage());
            builder.winner("DRAW");
            builder.verdictText(axiomResponse);
        }
        return builder.build();
    }

    private int extractScore(String response, String field) {
        try {
            String marker = field + ": ";
            int start = response.indexOf(marker);
            if (start == -1) return 5;
            int valueStart = start + marker.length();
            int valueEnd = response.indexOf("\n", valueStart);
            if (valueEnd == -1) valueEnd = response.length();
            return Integer.parseInt(response.substring(valueStart, valueEnd).trim());
        } catch (Exception e) {
            return 5;
        }
    }

    private String extractField(String response, String field) {
        try {
            String marker = field + ": ";
            int start = response.indexOf(marker);
            if (start == -1) return "";
            int valueStart = start + marker.length();
            int valueEnd = response.indexOf("\n", valueStart);
            if (valueEnd == -1) valueEnd = response.length();
            return response.substring(valueStart, valueEnd).trim();
        } catch (Exception e) {
            return "";
        }
    }
}