package com.exercise.demoforllm.entity;

import jakarta.persistence.*;
import lombok.Builder;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Builder
@Entity
@EntityListeners(AuditingEntityListener.class)
public class AiSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String summary; // 요약

    @Column(columnDefinition = "TEXT", nullable = false)
    private String contextDigest; // 요약의 맥락. 예: "최근 7일 요약 + 미완료 todo 5개"

    @Enumerated(EnumType.STRING)
    @Column(length = 10, nullable = false)
    private SummaryType type;

    public enum SummaryType {
        LONG, MEDIUM, SHORT     // 장기요약, 중기요약, 단기요약
    }

    @Column(updatable = false)
    private LocalDate startDate;

    @Column(updatable = false)
    private LocalDate endDate;

    @Column(updatable = false)
    @CreatedDate
    private LocalDateTime createdAt;
}
