const chatForm = document.getElementById("chat-form");
const chatInput = chatForm.querySelector("#chat-form input");

// ############################################################################
// 텍스트 대화와 관련된 코드
// ############################################################################

// 함수(기능)는 여기에 저장
window.springai = window.springai || {};

// 대화 히스토리 불러오기 (데이터 불러오기)
const chatHistory = JSON.parse(localStorage.getItem('chatHistory')) || [];
// JS에서 ||은 앞에 있는 값이 '있으면' 그걸 그대로 반환
// 없으면 뒤의 값을 반환 (새 객체 생성)
// JSON.parse : 문자열(JSON)을 JS객체로 변환

// 질문-답변 쌍 추가
function addToHistory(question, answer){
    chatHistory.push({question, answer, timestamp: Date.now()});
    localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

// 페이지 로드시 히스토리 복원
window.addEventListener('DOMContentLoaded', () => {
    chatHistory.forEach(chat => {
        springai.addUserQuestion(chat.question, 'chatPanel'); // 지금 이미 완성된 텍스트(question)을 바로 그림
        const answerId = springai.addAnswerPlaceHolder('chatPanel'); // 아직 내용이 없고 나중에 텍스트(answer)을 채울 것임
        document.getElementById(answerId).textContent = chat.answer; // 응답(answer)을 화면에 출력
    })
})
// answerId : return uuid받았으므로 answerId = uuid임
// chat.answer : chatHistory의 각각을 chat으로 받았으므로, chatHistory의 .answer가 chat.answer가 되는 것

// Q. “히스토리 복원” 상황에서는 ‘나중에 응답을 추가할 필요’가 없다.
// 그런데도 지금 구조가 그렇게 보이는 데에는 의도적인 이유
// 설계 목표 : [질문 렌더링] → [답변 자리 생성] → [답변 채우기]
// 이 흐름을 다음에 모두 동일하게 적용하고 싶었던 것
// 1) 히스토리 복원
// 2) 새 질문 + LLM 응답
// 3) Flux 스트리밍



chatForm.addEventListener("submit", handleChatSubmit);

function handleChatSubmit(event) {
    event.preventDefault();

    const newQuestion = chatInput.value;
    chatInput.value = "";

    if(!newQuestion) return;

        springai.addUserQuestion(newQuestion, 'chatPanel'); // 지금 이미 완성된 텍스트(question)을 바로 그림
        const answerId = springai.addAnswerPlaceHolder('chatPanel'); // 아직 내용이 없고 나중에 텍스트(answer)을 채울 것임

        springai.setSpinner("spinner", true);        // 응답이 오기까지 스피너 보여주기


        fetch('/ai/chat-model',{
                method : "POST",
                headers : {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8',
                    'Accept':'text/plain'
                },
                body: new URLSearchParams({
                    question: newQuestion}) // @RequestParam("question")
            })
        .then(response => response.text())
        .then(answer => {
            // 응답(answer)을 화면에 출력
            document.getElementById(answerId).textContent = answer;
            // 히스토리에 저장
            addToHistory(newQuestion, answer)
            // 스크롤 이동
            springai.scrollToHeight('chatPanel');
            })
            .catch( (error) => {
                console.log(error);
                document.getElementById(answerId).textContent= "❌ 오류가 발생했습니다.";
            })
            .finally(() =>{
            springai.setSpinner("spinner", false);            // 스피너 숨기기
s
        });
    }



// ##### 사용자 질문을 보여줄 엘리먼트를 채팅 패널에 추가하는 함수 #####
springai.addUserQuestion = function (question, chatPanelId) {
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
  document.getElementById(chatPanelId).innerHTML += html;
  springai.scrollToHeight(chatPanelId);
};

// ##### 응답을 보여줄 엘리먼트를 채팅 패널에 추가하는 함수 #####
springai.addAnswerPlaceHolder = function (chatPanelId) {
  //id-를 붙이는 이유: 숫자로 시작하면 CSS 선택자 문법 에러 날 수 있음
  let uuid = "id-" + crypto.randomUUID();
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
  return uuid;
};


// ##### 채팅 패널의 스크롤을 제일 아래로 내려주는 함수 #####
springai.scrollToHeight = function (chatPanelId) {
  //DOM 업데이트보다 스크롤 이동이 먼저 되면 안되므로
  //스크롤 이동을 0.1초간 딜레이 시킴
  setTimeout(() => {
    const chatPanelElement = document.getElementById(chatPanelId);
    chatPanelElement.scrollTop = chatPanelElement.scrollHeight;
  }, 100);
};

// ##### 진행중임을 표시하는 함수 #####
springai.setSpinner = function(spinnerId, status) {
  if(status) {
    document.getElementById(spinnerId).classList.remove("d-none");
  } else {
    document.getElementById(spinnerId).classList.add("d-none");
  } // d-none : Bootstrap에서 display:none이라서 숨기는 클래스
}