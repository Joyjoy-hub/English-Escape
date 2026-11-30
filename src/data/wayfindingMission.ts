/** 길 찾기 미션 — 배경, 문구, 정답, 클릭 위치(%)는 여기에서 수정합니다. */
import { dialogue } from '../components/liam-dialogue/dialogueData'

export const LIAM_DONE = 'lobby-liam-done'
export const WAY_STRAIGHT_DONE = 'way-straight'
export const WAY_RIGHT_DONE = 'way-right'
export const WAY_DESK_DONE = 'way-desk'

export type Direction = 'left' | 'straight' | 'right'

export const wayfinding = {
  badge: 'ENGLISH ESCAPE',
  /** 화면 위에 고정되는 Liam의 안내 (대화 화면과 같은 문장) */
  speaker: dialogue.name,
  directions: dialogue.directions.replace('\n', ' '),
  backgrounds: {
    corridor: '/images/way-corridor.jpg',
    dutyfree: '/images/way-dutyfree.jpg',
    lobby: '/images/way-lobby.jpg',
  },
  arrows: [
    { direction: 'left' as Direction, icon: '←', label: 'Turn left' },
    { direction: 'straight' as Direction, icon: '↑', label: 'Go straight' },
    { direction: 'right' as Direction, icon: '→', label: 'Turn right' },
  ],
  correct: { corridor: 'straight' as Direction, dutyfree: 'right' as Direction },
  places: [
    { id: 'baggage', icon: '←', name: 'Baggage Claim', left: 3.3, top: 33, width: 23.6, height: 36 },
    { id: 'info', icon: '↑', name: 'Information Desk', left: 32.2, top: 34.5, width: 24, height: 36 },
    { id: 'cafe', icon: '→', name: 'Café', left: 82.4, top: 27, width: 16.6, height: 48 },
  ],
  correctPlace: 'info',
  door: { label: 'Open the exit door', left: 57.2, top: 37, width: 16.4, height: 26 },
  status: {
    corridor: 'Which way should you go? Choose an arrow.',
    dutyfree: 'Good! Now choose the next direction.',
    places: 'Which place should you go to?',
    door: 'You found a door next to the information desk! Click the door.',
    success: 'You escaped the airport!',
  },
  wrongWay: 'That is not the way. Read Liam’s directions again.',
  wrongPlace: (name: string) => `This is the ${name}. Look for another place.`,
  hints: {
    corridor: 'Liam said, “Go straight.”',
    dutyfree: 'After going straight, turn right.',
    places: 'The exit is next to the information desk.',
    door: 'Look for the green EXIT sign.',
    success: 'You made it!',
  },
}
