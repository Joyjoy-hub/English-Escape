/** 학습 전광판에 붙는 설명. 키는 미션 표현(en)과 똑같아야 합니다. 없는 표현은 설명 없이 표시됩니다. */
export type LearnNote = {
  /** officer: 심사관·직원이 묻는 말, host: 호스트가 하는 말, you: 내가 할 말 */
  who: 'officer' | 'host' | 'you'
  topic: string
  /** 큰 문장에서 밑줄 칠 단어 (띄어쓰기로 나눈 모양 그대로) */
  keys: string[]
  words: { en: string; ko: string }[]
}

export const learnNotes: Record<string, LearnNote> = {
  'What is the purpose of your visit?': {
    who: 'officer',
    topic: '방문 목적 묻기',
    keys: ['purpose', 'visit?'],
    words: [{ en: 'purpose', ko: '목적' }, { en: 'visit', ko: '방문' }],
  },
  "I'm here to study.": {
    who: 'you',
    topic: '목적 답하기',
    keys: ['here', 'study.'],
    words: [{ en: 'here', ko: '여기에' }, { en: 'study', ko: '공부하다' }],
  },
  'How long will you stay?': {
    who: 'officer',
    topic: '체류 기간 묻기',
    keys: ['How', 'long', 'stay?'],
    words: [{ en: 'how long', ko: '얼마나 오래' }, { en: 'stay', ko: '머무르다' }],
  },
  'Where will you be staying?': {
    who: 'officer',
    topic: '숙소 묻기',
    keys: ['Where', 'staying?'],
    words: [{ en: 'where', ko: '어디에' }, { en: 'staying', ko: '머무르는' }],
  },
  'Could you say that again?': {
    who: 'you',
    topic: '다시 부탁하기',
    keys: ['say', 'again?'],
    words: [{ en: 'say', ko: '말하다' }, { en: 'again', ko: '다시' }],
  },
  "I'd like to fill out this form.": {
    who: 'you',
    topic: '서류 작성 요청하기',
    keys: ['fill', 'out', 'form.'],
    words: [{ en: 'fill out', ko: '작성하다' }, { en: 'form', ko: '서류' }],
  },

  // 숙소 (호텔 체크인 + 홈스테이)
  'I have a reservation.': {
    who: 'you',
    topic: '예약했다고 말하기',
    keys: ['have', 'reservation.'],
    words: [{ en: 'have', ko: '(예약이) 있다' }, { en: 'reservation', ko: '예약' }],
  },
  "I think I'm at the wrong place.": {
    who: 'you',
    topic: '장소를 잘못 왔다고 말하기',
    keys: ['think', 'wrong', 'place.'],
    words: [{ en: 'wrong', ko: '잘못된' }, { en: 'place', ko: '장소' }],
  },
  'Could you call this number for me?': {
    who: 'you',
    topic: '전화 부탁하기',
    keys: ['call', 'number'],
    words: [{ en: 'call', ko: '전화하다' }, { en: 'number', ko: '번호' }],
  },
  'Are you Mrs. Taylor?': {
    who: 'you',
    topic: '상대 확인하기',
    keys: ['Mrs.', 'Taylor?'],
    words: [{ en: 'Mrs.', ko: '~ 부인' }, { en: 'Taylor', ko: '테일러(성)' }],
  },
  'Where should I put my bag?': {
    who: 'you',
    topic: '짐 둘 곳 묻기',
    keys: ['Where', 'put', 'bag?'],
    words: [{ en: 'put', ko: '두다' }, { en: 'bag', ko: '가방' }],
  },
  'Where is the kitchen?': {
    who: 'you',
    topic: '집 안 장소 묻기',
    keys: ['Where', 'kitchen?'],
    words: [{ en: 'where', ko: '어디' }, { en: 'kitchen', ko: '부엌' }],
  },
  'Help yourself.': {
    who: 'host',
    topic: '편하게 쓰라고 권하기',
    keys: ['Help', 'yourself.'],
    words: [{ en: 'help yourself', ko: '편하게 가져다 쓰다' }, { en: 'yourself', ko: '스스로' }],
  },
}
