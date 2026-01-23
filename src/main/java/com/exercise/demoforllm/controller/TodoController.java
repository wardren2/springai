package com.exercise.demoforllm.controller;

import com.exercise.demoforllm.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RequestMapping("ai/todo")
@RequiredArgsConstructor
@RestController
public class TodoController {

    private final AiService aiService;

    @PostMapping(
            value = "/reaction",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE, // form 방식으로 온 것만 받겠다
            produces = MediaType.TEXT_PLAIN_VALUE // 문자열 방식
    )
    public String getTodoReaction(@RequestParam("todo") String todo) {
        String answerText = aiService.generateTodoReaction(todo);
        return answerText;
    }
}
