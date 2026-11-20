package com.exercise.demoforllm.service;

import com.exercise.demoforllm.entity.TodoCategory;
import com.exercise.demoforllm.repository.TodoRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.Message;
import org.springframework.ai.chat.messages.SystemMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;


@Service
@Slf4j
@RequiredArgsConstructor
public class AiService {

    private final ChatModel chatModel;
    private final TodoRepository todoRepository;

    private final ObjectMapper objectMapper = new ObjectMapper(); // JSON문자열 -> Java객체로 변환하는 도구


    public String generateText(String question) {

        // 시스템 메시지 생성
        SystemMessage systemMessage = SystemMessage.builder()
                .text("사용자 질문에 답변하세요.")
                .build();
        // 사용자 메시지 생성
        UserMessage userMessage = UserMessage.builder()
                .text(question)
                .build();

        // ChatOptions 없이 Prompt 생성 - application.properties 설정 사용


        // 메시지 리스트
        List<Message> messages = List.of(systemMessage, userMessage);

        // 프롬프트 생성
        Prompt prompt = new Prompt(messages);

        // LLM에게 요청하고 응답받기
        ChatResponse chatResponse = chatModel.call(prompt);
        AssistantMessage assistantMessage = chatResponse.getResult().getOutput();
        String answer = assistantMessage.getText();

        return answer;
    }

    public String generateTodoReactionAndSave(String todo) {

        String categoryList = String.join(",",
                Arrays.stream(TodoCategory.values())
                        .map(TodoCategory::getDisplayName)
                        .toList());

        // 시스템 메시지 생성
        SystemMessage systemMessage = SystemMessage.builder()
                .text("사용자의 할 일에 대해 격려하거나 조언하는 짧은 반응을 한국어로 해주세요.")
                .build();
        // 사용자 메시지 생성
        UserMessage userMessage = UserMessage.builder()
                .text("할 일 : " + todo)
                .build();

        // ChatOptions 없이 Prompt 생성 - application.properties 설정 사용


        // 메시지 리스트
        List<Message> messages = List.of(systemMessage, userMessage);

        // 프롬프트 생성
        Prompt prompt = new Prompt(messages);

        // LLM에게 요청하고 응답받기
        ChatResponse chatResponse = chatModel.call(prompt);
        AssistantMessage assistantMessage = chatResponse.getResult().getOutput();
        String answer = assistantMessage.getText();

        return answer;
    }

}
