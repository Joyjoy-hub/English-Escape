# Cursor 요청문 (대화 화면)

`DialoguePage`를 첨부한 `reference-talk/index.html`처럼 바꿔줘.

## 먼저 할 일
코드를 수정하기 전에 DialoguePage, day1 JSON의 dialogue 블록, gameStore의 slots를 읽고
수정 계획을 알려줘. reference의 표정 연결 방식이 기존 선택지 데이터로 가능한지도 확인해.

## 화면
- 이미지: `reference-talk/images/`를 `public/images/`에 복사 (같은 이름이 있으면 덮어쓰지 말고 알려줘)
- 배경, 캐릭터, UI를 각각 분리. 캐릭터는 pointer-events: none
- 표정 4종은 겹쳐 두고 0.2초 페이드. james-great만 translateX(4%)
- 화면 글자는 모두 영어. 모바일 배치는 reference의 media query 참고

## 동작
- 질문 3개: 방문 목적, 체류 기간, 숙소 (기존 DialogueSlotId 사용)
- 좋은 답: great / 어색한 답: confused / 놀랄 답: surprised, 틀리면 다시 선택
- 3개 완료 → APPROVED 도장 1초 이상 → exit 단계로 이동 (/exit 화면이 아직 없으면 알려줘)

## 지킬 것
- reference의 대사는 예시. 기존 미션 JSON 대사를 사용하고, 바꿔야 하면 먼저 알려줘
- fillSlot, recordMistake, 저장 구조, StepGuard 규칙 유지
- "Restart" 버튼은 시험용. 게임에는 넣지 마
- 중복 클릭으로 슬롯이 두 번 처리되지 않게 해
