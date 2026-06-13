package com.archbattle.model;

import com.archbattle.enums.RoundStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "round_timers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoundTimer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "battle_id", nullable = false)
    private Battle battle;

    @Column(name = "round_number", nullable = false)
    private Integer roundNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "round_status", nullable = false)
    @Builder.Default
    private RoundStatus roundStatus = RoundStatus.ACTIVE;

    @Column(name = "started_at")
    @Builder.Default
    private LocalDateTime startedAt = LocalDateTime.now();

    @Column(name = "ends_at")
    private LocalDateTime endsAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "duration_seconds")
    @Builder.Default
    private Integer durationSeconds = 120;
}