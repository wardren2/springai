package com.exercise.demoforllm.repository;

import com.exercise.demoforllm.entity.AiSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AiSummaryRepository extends JpaRepository<AiSummary, Long> {
}
