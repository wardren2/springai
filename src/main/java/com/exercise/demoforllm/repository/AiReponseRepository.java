package com.exercise.demoforllm.repository;

import com.exercise.demoforllm.entity.AiResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AiReponseRepository extends JpaRepository<AiResponse, Long> {
}
