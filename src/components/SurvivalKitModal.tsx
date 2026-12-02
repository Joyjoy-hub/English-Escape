import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import { learnNotes } from '../data/learnNotes'
import { LOBBY_BIRD_DONE } from '../data/lobbyKiwiPuzzle'
import { LIAM_DONE } from '../data/wayfindingMission'
import { speak, stopSpeaking } from '../lib/tts/ttsClient'
import { useGameStore } from '../store/gameStore'
import './SurvivalKitModal.css'

type SurvivalKitModalProps = {
  isOpen: boolean
  onClose: () => void
}

type SurvivalKitTab = 'phrases' | 'words' | 'memo'

const TABS: { id: SurvivalKitTab; label: string }[] = [
  { id: 'phrases', label: 'Phrases' },
  { id: 'words', label: 'Words' },
  { id: 'memo', label: 'Memo' },
]

/** 단어 탭 왼쪽 페이지(심사대에서)에 놓을 단어. 나머지는 오른쪽 페이지에 놓입니다. */
const DESK_WORDS = ['passport', 'officer', 'form', 'desk', 'arrival']

type MemoStage = 'clues' | 'talk' | 'lobby' | 'liam' | 'way' | 'exit'

type Pair = { en: string; ko: string }

/** 단계별 메모. 왼쪽은 할 일, 오른쪽은 그 단계에서 도움이 되는 말입니다. 정답은 적지 않습니다. */
const MEMOS: Record<MemoStage, { steps: Pair[]; tipTitle?: Pair; tips?: Pair[] }> = {
  // 'clues' 단계의 오른쪽 페이지는 서랍 코드 그림입니다.
  clues: {
    steps: [
      { en: 'Find three clues', ko: '안내판 · 입국신고서 · 안내방송' },
      { en: 'Open the drawer', ko: '잠긴 서랍에서 여권 찾기' },
      { en: 'Talk to the officer', ko: '방문 목적 · 체류 기간 · 숙소 · 짐 신고' },
    ],
  },
  talk: {
    steps: [
      { en: 'Say why you are here', ko: '방문 목적 말하기' },
      { en: 'Say how long you will stay', ko: '체류 기간 말하기' },
      { en: 'Say where you will stay', ko: '숙소 말하기' },
      { en: 'Declare what you brought', ko: '가져온 물건 신고하기' },
    ],
    tipTitle: { en: 'Not sure?', ko: '잘 못 들었을 때' },
    tips: [{ en: 'Could you say that again?', ko: '다시 한 번 말해 주시겠어요?' }],
  },
  lobby: {
    steps: [
      { en: 'Find the alphabet note', ko: '바닥에서 알파벳 쪽지 찾기' },
      { en: 'Solve the word puzzle', ko: '설명을 읽고 단어 맞히기' },
      { en: 'Check the display case', ko: '진열장에서 정답 찾아 누르기' },
    ],
    tipTitle: { en: 'Helpful words', ko: '도움 단어' },
    tips: [
      { en: 'fly', ko: '날다' },
      { en: 'beak', ko: '부리' },
      { en: 'symbol', ko: '상징' },
    ],
  },
  liam: {
    steps: [
      { en: 'Talk to Officer Liam', ko: 'Liam과 대화하기' },
      { en: 'Ask where you want to go', ko: '가고 싶은 곳 묻기' },
      { en: 'Remember the directions', ko: '길 안내 기억하기' },
    ],
    tipTitle: { en: 'Helpful words', ko: '도움 단어' },
    tips: [
      { en: 'exit', ko: '출구' },
      { en: 'departure gate', ko: '출발 탑승구' },
      { en: 'baggage claim', ko: '수하물 찾는 곳' },
    ],
  },
  way: {
    steps: [
      { en: 'Follow the directions', ko: 'Liam이 알려 준 길 따라가기' },
      { en: 'Find the right place', ko: '알맞은 장소 고르기' },
      { en: 'Open the exit door', ko: '출구 문 열기' },
    ],
    tipTitle: { en: 'Helpful words', ko: '도움 단어' },
    tips: [
      { en: 'go straight', ko: '직진하다' },
      { en: 'turn left / right', ko: '왼쪽 / 오른쪽으로 돌다' },
      { en: 'next to', ko: '~ 옆에' },
    ],
  },
  exit: {
    steps: [
      { en: 'Tap the EXIT sign', ko: 'EXIT 표지판 누르기' },
      { en: 'Listen to the announcement', ko: '안내방송 듣기' },
      { en: 'Use the keypad', ko: '키패드에 내가 나갈 문 번호 누르기' },
    ],
    tipTitle: { en: 'Helpful words', ko: '도움 단어' },
    tips: [
      { en: 'passenger', ko: '승객' },
      { en: 'host family', ko: '홈스테이 가족' },
      { en: 'take a bus / taxi', ko: '버스 / 택시를 타다' },
    ],
  },
}

const CODE_PARTS = [
  { en: 'Desk no.', ko: '데스크 번호' },
  { en: 'Months', ko: '체류 개월 수' },
  { en: 'Group no.', ko: '그룹 번호' },
]

function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />
    </svg>
  )
}

function PageHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="kit-page-head">
      <h2>{title}</h2>
      <span>{sub}</span>
    </div>
  )
}

export function SurvivalKitModal({ isOpen, onClose }: SurvivalKitModalProps) {
  const mission = useGameStore((state) => state.mission)
  const step = useGameStore((state) => state.step)
  const slots = useGameStore((state) => state.slots)
  const doneIds = useGameStore((state) => state.unlockedLockIds)
  const [tab, setTab] = useState<SurvivalKitTab>('phrases')

  // 수첩을 닫으면 재생 중인 음성을 멈춥니다.
  useEffect(() => {
    if (isOpen) return stopSpeaking
  }, [isOpen])

  if (!isOpen) return null

  const expressions = mission?.expressions ?? []
  const vocabulary = mission?.vocabulary ?? []

  // 지금 진행 중인 단계에 맞는 메모를 고릅니다.
  const talkDone = mission?.dialogue.slots.every((slot) => slots[slot.id]) ?? false
  const memoStage: MemoStage =
    step === 'exit' || step === 'result'
      ? 'exit'
      : step !== 'dialogue'
        ? 'clues'
        : doneIds.includes(LIAM_DONE)
          ? 'way'
          : doneIds.includes(LOBBY_BIRD_DONE)
            ? 'liam'
            : talkDone
              ? 'lobby'
              : 'talk'
  const memo = MEMOS[memoStage]

  const isOfficerLine = (en: string) => (learnNotes[en]?.who ?? (en.endsWith('?') ? 'officer' : 'you')) === 'officer'
  const phrasePages = [
    { title: 'Officer asks', sub: '심사관의 질문', items: expressions.filter((item) => isOfficerLine(item.en)) },
    { title: 'You say', sub: '내가 할 말', items: expressions.filter((item) => !isOfficerLine(item.en)) },
  ]

  let deskWords = vocabulary.filter((item) => DESK_WORDS.includes(item.word))
  let otherWords = vocabulary.filter((item) => !DESK_WORDS.includes(item.word))
  const isThemed = deskWords.length > 0 && otherWords.length > 0
  if (!isThemed) {
    const half = Math.ceil(vocabulary.length / 2)
    deskWords = vocabulary.slice(0, half)
    otherWords = vocabulary.slice(half)
  }
  const wordPages = [
    { title: isThemed ? 'At the desk' : 'Words', sub: isThemed ? '심사대에서' : '필수 어휘', items: deskWords },
    { title: isThemed ? 'About your visit' : 'More words', sub: isThemed ? '방문에 대해' : '필수 어휘', items: otherWords },
  ]

  return createPortal(
    <div className="survival-kit-backdrop" onClick={onClose}>
      <div
        className="kit-passport"
        role="dialog"
        aria-modal="true"
        aria-labelledby="survival-kit-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="kit-top">
          <p id="survival-kit-title" className="kit-title">
            SURVIVAL KIT
          </p>
          <nav className="kit-tabs" aria-label="수첩 메뉴">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={tab === item.id ? 'kit-tab is-active' : 'kit-tab'}
                aria-pressed={tab === item.id}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="kit-book">
          <div className="kit-spread">
            {tab === 'phrases'
              ? phrasePages.map((page) => (
                  <section key={page.title} className="kit-page">
                    <PageHead title={page.title} sub={page.sub} />
                    <div className="kit-list">
                      {page.items.map((item) => (
                        <div key={item.en} className="kit-phrase">
                          <div>
                            <p className="kit-phrase-en">{item.en}</p>
                            <p className="kit-phrase-ko">{item.ko}</p>
                          </div>
                          <button
                            type="button"
                            className="kit-speak"
                            aria-label={`${item.en} 발음 듣기`}
                            onClick={() => void speak('study', item.en)}
                          >
                            <SpeakerIcon />
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                ))
              : null}

            {tab === 'words'
              ? wordPages.map((page) => (
                  <section key={page.title} className="kit-page">
                    <PageHead title={page.title} sub={page.sub} />
                    <div className="kit-list">
                      {page.items.map((item) => (
                        <div key={item.word} className="kit-word">
                          <span className="kit-word-en">{item.word}</span>
                          <span className="kit-word-ko">{item.meaning}</span>
                          <button
                            type="button"
                            className="kit-speak is-small"
                            aria-label={`${item.word} 발음 듣기`}
                            onClick={() => void speak('study', item.word)}
                          >
                            <SpeakerIcon />
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                ))
              : null}

            {tab === 'memo' && mission?.id === 'day1-immigration' ? (
              <>
                <section className="kit-page">
                  <PageHead title="Your mission" sub="지금 할 일" />
                  <ol className="kit-steps">
                    {memo.steps.map((item, index) => (
                      <li key={item.en}>
                        <span className="kit-step-number">{index + 1}</span>
                        <div>
                          <p className="kit-step-en">{item.en}</p>
                          <p className="kit-step-ko">{item.ko}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
                {memoStage === 'clues' ? (
                  <section className="kit-page">
                    <PageHead title="Drawer code" sub="서랍 코드" />
                    <div className="kit-code">
                      {CODE_PARTS.map((part, index) => (
                        <div key={part.en} className="kit-code-group">
                          {index > 0 ? <span className="kit-code-plus">+</span> : null}
                          <div className="kit-code-box">
                            <b>?</b>
                            <strong>{part.en}</strong>
                            <small>{part.ko}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="kit-code-note">세 숫자를 차례로 이으면 서랍 코드예요.</p>
                  </section>
                ) : (
                  <section className="kit-page">
                    <PageHead title={memo.tipTitle?.en ?? ''} sub={memo.tipTitle?.ko ?? ''} />
                    <ul className="kit-tips">
                      {memo.tips?.map((tip) => (
                        <li key={tip.en}>
                          <p className="kit-step-en">{tip.en}</p>
                          <p className="kit-step-ko">{tip.ko}</p>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            ) : null}

            {tab === 'memo' && mission?.id !== 'day1-immigration' ? (
              <section className="kit-page">
                <PageHead title="Your mission" sub="할 일" />
                <p className="kit-memo-text">{mission?.intro ?? '미션 메모가 없습니다.'}</p>
              </section>
            ) : null}
          </div>

          <button type="button" className="kit-close" aria-label="닫기" onClick={onClose}>
            ×
          </button>
        </div>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
