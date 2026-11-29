const chatForm = document.getElementById("chat-form");
const chatInput = chatForm.querySelector("#chat-form input");

// ############################################################################
// 텍스트 대화와 관련된 코드
// ############################################################################

// 전역 객체에 함수 저장
window.springai = window.springai || {};
/**
springai 객체가 전역(window)에 등록됨
springai로 묶어서 'springai(채팅/LLM) 관련 기능' 이라는 의미가 명확해지게 함
이 함수들이 어디 소속인지 맥락이 보이게 함
다른 JS 파일에서 같은 이름 함수가 있으면 덮어써짐을 방지
*/

// ============================================================================
// 1. 채팅 히스토리 관리
// ============================================================================

// localStorage에서 대화 기록 불러오기
const chatHistory = JSON.parse(localStorage.getItem('chatHistory')) || [];

// localStorage에서 반응을 불러오기
const todoReaction = JSON.parse(localStorage.getItem('todoReaction')) || [];

// JS에서 ||은 앞에 있는 값이 '있으면' 그걸 그대로 반환
// 없으면 뒤의 값을 반환 (새 객체 생성)
// JSON.parse : 문자열(JSON)을 JS객체로 변환

// 새로운 질문-답변 쌍을 localStorage에 추가
function addToHistory(question, answer){
    chatHistory.push({question, answer, timestamp: Date.now()});
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

// 새로운 todo-반응 쌍을 localStorage에 추가
function addToTodoHistory(todoIds, reaction) {
    todoReaction.push({todoIds, reaction, timestamp: Date.now()});
    localStorage.setItem('todoReaction', JSON.stringify(todoReaction));
}

// ============================================================================
// 2. 페이지 로드 시 히스토리 복원
// ============================================================================

window.addEventListener('DOMContentLoaded', () => {
    chatHistory.forEach(chat => {
        springai.addUserQuestion(chat.question, 'chatPanel'); // 지금 이미 완성된 텍스트(question)을 바로 그림
        const answerId = springai.addAnswerPlaceHolder('chatPanel'); // 답변 자리 먼저 생성. 아직 내용이 없고 나중에 텍스트(answer)을 채울 것임
        document.getElementById(answerId).textContent = chat.answer; // 응답(answer)을 화면에 출력
    })
    todoReaction.forEach(react => {
        springai.addSystemMessage(react.reaction,'todoReactPanel')
    })

})
// answerId : return uuid받았으므로 answerId = uuid
// chat.answer : chatHistory의 각각을 chat으로 받았으므로, chatHistory의 .answer가 chat.answer가 되는 것

// Q. “히스토리 복원” 상황에서는 ‘나중에 응답을 추가할 필요’가 없다.
// 그런데도 지금 구조가 그렇게 보이는 데에는 의도적인 이유
// 설계 목표 : [질문 렌더링] → [답변 자리 생성] → [답변 채우기]
// 이 흐름을 다음에 모두 동일하게 적용하고 싶었던 것
// 1) 히스토리 복원
// 2) 새 질문 + LLM 응답
// 3) Flux 스트리밍

// ============================================================================
// 3. 새 질문 제출 처리
// ============================================================================

chatForm.addEventListener("submit", handleChatSubmit);

function handleChatSubmit(event) {
    event.preventDefault();

    const newQuestion = chatInput.value.trim(); // 공백 제거 및 의미 있는 문자열만 아래 로직으로 내려보낸다
    chatInput.value = "";

    if(!newQuestion) return;

    // 1) 질문 화면에 출력
    springai.addUserQuestion(newQuestion, 'chatPanel'); // chatPanel, chatPanelId 연동 2. 이때 1함수가 실행. 그때 chatPanelId = 'chatPanel'
    // 2) 답변 자리 먼저 생성
    const answerId = springai.addAnswerPlaceHolder('chatPanel');
    // 3) 로딩 스피너 표시
    springai.setSpinner("spinner", true);

    // 4) 서버에 질문 전송
    fetch('/ai/chat-model',{
        method : "POST",
        headers : {
            'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
            'Accept':'text/plain'
        },
        body: new URLSearchParams({
            question: newQuestion}) // @RequestParam("question")
    })
    .then(response => response.text()) //  응답 객체의 body(ReadableStream)를 문자열로 읽는다 (Controller에서 String을 받지만, 응답객체 안에는 상태코드,헤더도 있으므로 그 중 본문인 text만 추출. 상태코드 및 헤더는 각각 .status, .header로 추출 가능)
    .then(answer => {
        // 5) 답변 화면에 출력
        document.getElementById(answerId).textContent = answer;
        // 6) 히스토리 저장
        addToHistory(newQuestion, answer)
        // 7) 스크롤 이동
        springai.scrollToHeight('chatPanel');
        })
        .catch( (error) => {
            console.log(error);
            document.getElementById(answerId).textContent= "❌ 오류가 발생했습니다.";
        })
        .finally(() =>{
        springai.setSpinner("spinner", false);            // 8) 로딩 스피너 숨기기

    });
}

// ============================================================================
// 4. UI 렌더링 함수들
// ============================================================================

// ##### 사용자 질문을 보여줄 엘리먼트를 채팅 패널에 추가하는 함수 #####
springai.addUserQuestion = function (question, chatPanelId) { // chatPanel, chatPanelId 연동 1. springail.addUserQuestion에 이 함수가 저장됨. {}안 코드는 아직 실행X
  const html = `
    <div class="d-flex justify-content-end m-2">
      <table>
        <tr>
          <td><img src="/image/user.png" width="30"/></td>
          <td><span>${question}</span></td>
        </tr>
      </table>
    </div>
  `;
  document.getElementById(chatPanelId).innerHTML += html; // chatPanel과 chatPanelId가 연동되었으므로, 이때 HTML의 <div id="chatPanel">를 조작. chatPanel을 변수로 안 받아도 조작할 수 있다!
  springai.scrollToHeight(chatPanelId);
};

// ##### AI 답변을 위한 빈 공간 생성 (나중에 채울 예정) #####
springai.addAnswerPlaceHolder = function (chatPanelId) {
  //id-를 붙이는 이유: 숫자로 시작하면 CSS 선택자 문법 에러 날 수 있음 (ex: CSS에서 #550e8400 -> 문법에러)
  let uuid = "id-" + crypto.randomUUID(); // crypto.randomUUID(): 브라우저가 제공하는 UUID(고유 식별자) 생성 함수. 호출할 때마다 절대 겹치지 않을 확률이 매우 높은 문자열을 하나 만들어줌
  let html = `
    <div class="d-flex justify-content-start border-bottom m-2">
      <table>
        <tr>
          <td><img src="/image/assistant.png" width="50"/></td>
          <td><span id="${uuid}"></span></td>
        </tr>
      </table>       
    </div>
  `;
  document.getElementById(chatPanelId).innerHTML += html;
  return uuid; // 나중에 이 id로 답변 채우기
};

// ============================================================================
// 5. UI 유틸리티 함수들
// ============================================================================

// ##### 채팅 패널의 스크롤을 제일 아래로 내려주는 함수 #####
springai.scrollToHeight = function (chatPanelId) {
  //DOM 업데이트보다 스크롤 이동이 먼저 되면 안되므로
  //스크롤 이동을 0.1초간 딜레이 시킴
  setTimeout(() => {
    const chatPanelElement = document.getElementById(chatPanelId);
    chatPanelElement.scrollTop = chatPanelElement.scrollHeight; // 자동으로 가능한 최대값으로 맞춰줌(scrollHeight이 scrollTop의 최대허용값보다 커도)
  }, 100);
};
/**
    chatPanelElement.scrollHeight: 채팅창의 실제 전체 높이(화면에 안 보이는 위쪽까지 포함)
    chatPanelElement.scrollTop: 현재 스크롤 바의 위치(맨 위: 0, 아래로 내려갈수록 숫자 커짐)
*/

// ##### 로딩 스피너 표시/숨김 #####
springai.setSpinner = function(spinnerId, status) {
  if(status) {
    document.getElementById(spinnerId).classList.remove("d-none"); // 보이기
  } else {
    document.getElementById(spinnerId).classList.add("d-none"); //숨기기
  }
  // d-none : Bootstrap에서 display:none이라서 숨기는 클래스
  // 즉, status=true면 진행중임을 표시,
  // status=false면 진행중임을 숨김(완료)
}

// ============================================================================
// 6. Todo 관련 AI 기능
// ============================================================================

// ##### Todo 작성시 AI 호출 #####
springai.generateTodoReaction = async function(newTodo){
    springai.setSpinner("spinner", true);

    try {
    const response = await fetch('/ai/todo/reaction',{
        method: 'POST',
        headers : {
            'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
            'Accept':'text/plain'
        },
        body: new URLSearchParams({todo: newTodo}) // @RequestParam("question")
    });
    return await response.text();
    } finally{
        springai.setSpinner("spinner", false);
    }
};

// ============================================================================
// 7. 전체삭제 기능
// ============================================================================

// 1) Todo AI 코멘트 전체삭제
const clearTodoReactionBtn = document.getElementById("clear-todo-reaction-btn");
if (clearTodoReactionBtn) {
    clearTodoReactionBtn.addEventListener("click", () => {
        // 배열을 비우고 localStorage에서 삭제
        todoReaction.length = 0;
        localStorage.removeItem('todoReaction');

        // 화면에 표시된 내용 비우기
        const todoReactPanel = document.getElementById('todoReactPanel');
        if (todoReactPanel) {
            todoReactPanel.innerHTML = '';
        }
    });
}

// 2) 채팅 대화 전체삭제
const clearChatBtn = document.getElementById("clear-chat-btn");
if (clearChatBtn) {
    clearChatBtn.addEventListener("click", () => {
        // 배열을 비우고 localStorage에서 삭제
        chatHistory.length = 0;
        localStorage.removeItem('chatHistory');

        // 화면에 표시된 내용 비우기
        const chatPanel = document.getElementById('chatPanel');
        if (chatPanel) {
            chatPanel.innerHTML = '';
        }
    });
}



