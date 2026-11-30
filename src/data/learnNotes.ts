/** 학습 전광판에 붙는 설명. 키는 미션 표현(en)과 똑같아야 합니다. 없는 표현은 설명 없이 표시됩니다. */
export type LearnNote = {
  who: 'officer' | 'you'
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
}
