package com.exercise.demoforllm.entity;

import jakarta.persistence.*;
import lombok.Builder;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Builder
@Entity
@EntityListeners(AuditingEntityListener.class)
public class AiResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String response;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String contextDigest; // 응답의 맥락 (LLM이 작성)

    @Enumerated(EnumType.STRING)
    @Column(length = 10, nullable = false)
    private ResponseType responseType;

    public enum ResponseType {
        TODO, CHAT
    }

    @Column(nullable = false)
    @Builder.Default
    private boolean isSummarized = false;

    @Column(updatable = false)
    @CreatedDate
    private LocalDateTime createdAt;


}
