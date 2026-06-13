package com.archbattle.service;

import com.archbattle.dto.response.DiagramResponse;
import com.archbattle.enums.Architect;
import com.archbattle.model.ArchitectureDiagram;
import com.archbattle.model.Battle;
import com.archbattle.repository.ArchitectureDiagramRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DiagramService {

    private final ArchitectureDiagramRepository diagramRepository;

    public String extractMermaidCode(String aiResponse) {
        try {
            // Attempt 1 — [DIAGRAM]...[/DIAGRAM] tags
            int start = aiResponse.indexOf("[DIAGRAM]");
            int end   = aiResponse.indexOf("[/DIAGRAM]");
            if (start != -1 && end != -1 && end > start) {
                String code = aiResponse.substring(start + 9, end).trim();
                if (isValidMermaidCode(code)) return code;
            }

            // Attempt 2 — ```mermaid...``` fences
            int mermaidStart = aiResponse.indexOf("```mermaid");
            int mermaidEnd   = aiResponse.indexOf("```", mermaidStart + 10);
            if (mermaidStart != -1 && mermaidEnd != -1) {
                String code = aiResponse
                        .substring(mermaidStart + 10, mermaidEnd).trim();
                if (isValidMermaidCode(code)) return code;
            }

            // Attempt 3 — raw graph LR or graph TD block
            int lrStart = aiResponse.indexOf("graph LR");
            if (lrStart != -1) {
                String code = aiResponse.substring(lrStart).trim();
                // Take only until double newline or end
                int codeEnd = code.indexOf("\n\n");
                if (codeEnd != -1) code = code.substring(0, codeEnd).trim();
                if (isValidMermaidCode(code)) return code;
            }

            int tdStart = aiResponse.indexOf("graph TD");
            if (tdStart != -1) {
                String code = aiResponse.substring(tdStart).trim();
                int codeEnd = code.indexOf("\n\n");
                if (codeEnd != -1) code = code.substring(0, codeEnd).trim();
                if (isValidMermaidCode(code)) return code;
            }

        } catch (Exception e) {
            log.warn("Could not extract Mermaid diagram: {}", e.getMessage());
        }

        // Return null instead of fallback — caller will handle null
        log.warn("No valid Mermaid diagram found in AI response");
        return null;
    }

    private boolean isValidMermaidCode(String code) {
        if (code == null || code.isBlank()) return false;
        return code.contains("-->") || code.contains("==>") ||
                code.contains("-.->") || code.contains("---");
    }

    public String extractArgument(String aiResponse) {
        try {
            // Case 1 — properly formatted [ARGUMENT]...[/ARGUMENT]
            int start = aiResponse.indexOf("[ARGUMENT]");
            int end   = aiResponse.indexOf("[/ARGUMENT]");
            if (start != -1 && end != -1) {
                return aiResponse.substring(start + 10, end).trim();
            }

            // Case 2 — AI skipped opening tag, has [/ARGUMENT] only
            // Everything before [/ARGUMENT] is the argument
            if (end != -1) {
                return aiResponse.substring(0, end).trim();
            }

            // Case 3 — No tags at all, strip everything from [DIAGRAM] onward
            int diagramStart = aiResponse.indexOf("[DIAGRAM]");
            if (diagramStart != -1) {
                return aiResponse.substring(0, diagramStart).trim();
            }

            // Case 4 — Strip raw mermaid graph block
            int graphStart = aiResponse.indexOf("graph TD");
            if (graphStart != -1) {
                return aiResponse.substring(0, graphStart).trim();
            }

            // Last resort — return full response stripped of diagram syntax
            return aiResponse
                    .replaceAll("(?s)```mermaid.*?```", "")
                    .replaceAll("(?s)\\[DIAGRAM\\].*?\\[/DIAGRAM\\]", "")
                    .trim();

        } catch (Exception e) {
            log.warn("Could not extract argument from response");
            return aiResponse;
        }
    }

    public ArchitectureDiagram saveDiagram(Battle battle, Architect architect,
                                           String mermaidCode, Integer roundNumber) {
        // If no valid diagram extracted, try to reuse previous round's diagram
        if (mermaidCode == null || mermaidCode.isBlank()) {
            log.warn("No diagram for {} round {} — reusing previous",
                    architect.name(), roundNumber);
            mermaidCode = getPreviousDiagram(battle, architect, roundNumber);
        }

        if (mermaidCode == null || mermaidCode.isBlank()) {
            log.warn("No previous diagram found either — skipping save");
            return null;
        }

        // Check if identical diagram already saved for this round
        java.util.Optional<ArchitectureDiagram> existing =
                diagramRepository.findByBattleAndArchitectAndRoundNumber(
                        battle, architect, roundNumber);
        if (existing.isPresent()) {
            return existing.get();
        }

        ArchitectureDiagram diagram = ArchitectureDiagram.builder()
                .battle(battle)
                .architect(architect)
                .mermaidCode(mermaidCode)
                .roundNumber(roundNumber)
                .build();
        return diagramRepository.save(diagram);
    }

    private String getPreviousDiagram(Battle battle, Architect architect,
                                      Integer roundNumber) {
        return diagramRepository
                .findByBattleOrderByRoundNumberAsc(battle)
                .stream()
                .filter(d -> d.getArchitect() == architect &&
                        d.getRoundNumber() < roundNumber)
                .reduce((first, second) -> second) // get latest
                .map(ArchitectureDiagram::getMermaidCode)
                .orElse(null);
    }

    public List<DiagramResponse> getDiagramsForBattle(Battle battle) {
        return diagramRepository.findByBattleOrderByRoundNumberAsc(battle)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<DiagramResponse> getDiagramsForRound(Battle battle, Integer roundNumber) {
        return diagramRepository.findByBattleAndRoundNumber(battle, roundNumber)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private String generateFallbackDiagram() {
        return """
                graph TD
                    Client --> APIGateway
                    APIGateway --> ServiceA
                    APIGateway --> ServiceB
                    ServiceA --> Database
                    ServiceB --> Cache
                """;
    }

    private DiagramResponse toResponse(ArchitectureDiagram diagram) {
        return DiagramResponse.builder()
                .id(diagram.getId())
                .architect(diagram.getArchitect().name())
                .mermaidCode(diagram.getMermaidCode())
                .roundNumber(diagram.getRoundNumber())
                .createdAt(diagram.getCreatedAt())
                .build();
    }
}