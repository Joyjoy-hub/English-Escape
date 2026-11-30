import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import { learnNotes } from '../data/learnNotes'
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

const IMMIGRATION_STEPS = [
  { en: 'Find three clues', ko: '안내판 · 입국신고서 · 안내방송' },
  { en: 'Open the drawer', ko: '잠긴 서랍에서 여권 찾기' },
  { en: 'Talk to the officer', ko: '방문 목적 · 체류 기간 · 숙소 말하기' },
]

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
  const [tab, setTab] = useState<SurvivalKitTab>('phrases')

  // 수첩을 닫으면 재생 중인 음성을 멈춥니다.
  useEffect(() => {
    if (isOpen) return stopSpeaking
  }, [isOpen])

  if (!isOpen) return null

  const expressions = mission?.expressions ?? []
  const vocabulary = mission?.vocabulary ?? []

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
                  <PageHead title="Your mission" sub="할 일" />
                  <ol className="kit-steps">
                    {IMMIGRATION_STEPS.map((step, index) => (
                      <li key={step.en}>
                        <span className="kit-step-number">{index + 1}</span>
                        <div>
                          <p className="kit-step-en">{step.en}</p>
                          <p className="kit-step-ko">{step.ko}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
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
