package com.exercise.demoforllm.controller;

import com.exercise.demoforllm.service.AiService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/ai")
@RequiredArgsConstructor
@Slf4j
public class AiController {

    private final AiService aiService;

    // ##### 요청 매핑 메소드 #####
    @PostMapping(
            value = "/chat-model",
            consumes = MediaType.APPLICATION_FORM_URLENCODED_VALUE, // form 방식으로 온 것만 받겠다
            produces = MediaType.TEXT_PLAIN_VALUE // 문자열 방식
    )
    public String chatModel(@RequestParam("question") String question) {
        String answerText = aiService.generateText(question);
        return answerText;
    }

    /**
     * @PostMapping이지만
     * 이 메서드는 “조회(Read)”도 아니고
     * “등록/수정/삭제(CRUD)”도 아니다.
     * 👉 “처리(Processing) 요청”이야.
     *
     * read 아닌 이유: 서버에 미리 저장된 answer 리소스가 없음
     * create 아닌 이유: DB에 저장 ❌. 리소스 생성 ❌. 요청 끝나면 결과 사라짐 ⭕️
     * 수정(Update), 삭제(Delete) 아닌 이유 : 기존 리소스 없음. 수정할 대상도 없음. 삭제할 것도 없음
     *
     * 그럼 이 작업의 정체는?
     * 👉 “Command / Processing API”
     * “서버에게 어떤 계산이나 처리를 요청하고,
     * 그 결과를 즉시 반환하는 API”
     *
     * 왜 POST를 쓰는 게 맞나?
     * 이유 ① GET은 부적절함
     * URL 길이 제한
     * 질문 내용이 URL에 노출 (보안 ❌)
     * 캐시될 위험
     * “조회” 의미와 안 맞음
     *
     * 이유 ② POST는 “처리 요청”에 적합
     * POST의 또 다른 공식적 의미:
     * “서버에게 처리를 요청한다”
     * 결과가 매번 달라질 수 있음
     * 멱등 아님
     * 캐시 X
     * 👉 LLM 호출과 딱 맞음
     *
     * return이 있으면 조회 아닌가? ← 핵심 오해 포인트
     * ❗ 조회인지 아닌지는 return이 아니라 “기존 리소스가 있는지 여부” 기준
     * 👉 “결과를 돌려준다” ≠ 조회
     *
     * “이 API는 CRUD에 해당하지 않고,
     * 사용자의 입력을 받아 서버에서 연산을 수행한 뒤
     * 그 결과를 반환하는 processing API입니다.
     * GET은 조회 의미와 맞지 않고,
     * POST가 ‘처리 요청’의 의미로 가장 적절하다고 판단했습니다.”
     * 👉 이 답변 나오면 면접관 고개 끄덕임
     */

    /**
     * consumes : 이 API는 이 형식의 요청만 받는다
     * produces : 이 API는 이 형식으로만 응답한다
     *
     * form 방식
     * HTTP 요청 바디가 이렇게 생긴 것:
     * question=hello&lang=en
     * 키=값 을 &로 연결
     * 키=값 & 키=값
     *
     */

}
