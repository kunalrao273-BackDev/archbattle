package com.archbattle.model;

import com.archbattle.enums.BattleStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "battles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Battle {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "use_case", nullable = false)
    private String useCase;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private BattleStatus status = BattleStatus.WAITING;

    private String winner;

    @Column(name = "judge_verdict", columnDefinition = "TEXT")
    private String judgeVerdict;

    @Column(name = "nova_votes")
    @Builder.Default
    private Integer novaVotes = 0;

    @Column(name = "rex_votes")
    @Builder.Default
    private Integer rexVotes = 0;

    @Column(name = "current_round")
    @Builder.Default
    private Integer currentRound = 0;

    @Column(name = "nova_rage_level")
    @Builder.Default
    private Integer novaRageLevel = 1;

    @Column(name = "rex_rage_level")
    @Builder.Default
    private Integer rexRageLevel = 1;

    @Column(name = "spectator_count")
    @Builder.Default
    private Integer spectatorCount = 0;

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @OneToMany(mappedBy = "battle", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<BattleMessage> messages = new ArrayList<>();

    @OneToMany(mappedBy = "battle", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Builder.Default
    private List<ArchitectureDiagram> diagrams = new ArrayList<>();
}