# Cursor 요청문 (서랍 화면)

`drawer-open.html`을 참고해서 서랍 화면을 바꿔줘. 이미 적용한 항목은 확인만 하고 다시 만들지 마.
코드를 수정하기 전에 계획을 먼저 알려줘.

- 텍스트 입력칸 대신 3자리 숫자 다이얼(▲▼, 0~9 순환, 키보드 위/아래 화살표 지원)
- 정답 438: "Unlocked!" 0.8초 후 서랍 열림 화면. 오답: 흔들림과 "Wrong code. Try again."
- 여권과 서류가 아래에서 차례로 올라오게
- 서랍 창의 글자는 모두 영어
- "Show your documents to the airport staff →" 버튼 → goToStep('dialogue') 후 /dialogue (0.4초 페이드)
- 이미 연 서랍은 다이얼 없이 서류 화면 표시
- 정답은 JSON의 기존 값을 쓰고, unlockLock과 저장 구조는 바꾸지 마
- PC와 모바일 폭에서 확인
