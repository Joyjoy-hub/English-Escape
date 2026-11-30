/** 공항 로비 알파벳 퍼즐 — 문구, 글자, 좌표는 여기에서 수정합니다. */

export const LOBBY_WORD_DONE = 'lobby-kiwi-word'
export const LOBBY_BIRD_DONE = 'lobby-kiwi-bird'

/** 왼쪽 알파벳 쪽지 */
export const letterNote = {
  rows: [
    ['K', 'F', 'I', 'A'],
    ['R', 'W', 'N', 'B'],
    ['D', 'I', 'V', 'O'],
  ],
}

/** 오른쪽 문제 패널 */
export const puzzlePanel = {
  title: 'Alphabet Puzzle',
  intro: 'Find the hidden word related to New Zealand.',
  riddle: ['I cannot fly.', 'I have a long beak.', 'I am a symbol of New Zealand.'],
  question: 'What am I?',
  instruction: 'Click the letters in order to make a 4-letter word.',
  answer: 'KIWI',
  clear: 'Clear',
  submit: 'Submit',
  wrong: 'Not quite. Try again!',
  hint: 'Hint: It is a brown bird that lives in New Zealand. It starts with K.',
}

/** 로비 화면. 좌표는 배경 그림 기준 % 입니다. */
export const lobbyScene = {
  background: '/images/lobby-birds.jpg',
  badge: 'ENGLISH ESCAPE',
  note: { label: 'Open the alphabet note', left: 6.8, top: 70.4, width: 21.2, height: 23.6 },
  birds: [
    { id: 'tui', label: 'Tūi', left: 31.8, top: 38.5, width: 12.4, height: 24.5 },
    { id: 'kiwi', label: 'Kiwi', left: 45.4, top: 39, width: 11.6, height: 24 },
    { id: 'kea', label: 'Kea', left: 57.2, top: 38, width: 12.2, height: 25 },
  ],
  correctBird: 'kiwi',
  status: {
    search: 'You passed immigration! Find the alphabet note on the floor.',
    select: 'Correct! The word is KIWI. Now click the Kiwi in the display case.',
    wrongBird: (name: string) => `That is the ${name}. Find the bird that cannot fly.`,
    found: 'Great! You found the Kiwi!',
  },
  hints: {
    search: 'Look at the paper on the floor, on the left.',
    select: 'The Kiwi has a long beak and no visible wings.',
    found: 'Talk to the airport officer.',
  },
}
