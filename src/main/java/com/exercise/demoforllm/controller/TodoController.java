package com.exercise.demoforllm.controller;

import com.exercise.demoforllm.entity.Todo;
import com.exercise.demoforllm.repository.TodoRepository;
import com.exercise.demoforllm.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;

@RequestMapping("ai/todo")
@RequiredArgsConstructor
@RestController
public class TodoController {

    private final AiService aiService;
    private final TodoRepository todoRepository;

    @PostMapping(
            value = "/reaction",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE, // form 방식으로 온 것만 받겠다
            produces = MediaType.TEXT_PLAIN_VALUE // 문자열 방식
    )
    public String getTodoReaction(@RequestParam("todo") String todo) {
        String answerText = aiService.generateTodoReactionAndSave(todo);
        return answerText;
    }

    @PostMapping("/create")
    public Todo createTodo(@RequestParam String title, @RequestParam String description, @RequestParam LocalDateTime dueDate, @RequestParam boolean isRecurring, @RequestParam Todo.Priority priority){

        Todo todo = Todo.builder()
                .title(title)
                .description(description)
                .dueDate(dueDate)
                .isRecurring(isRecurring)
                .priority(priority)
                .build();

        return todoRepository.save(todo);
    }

}
