import { useEffect, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'

import { preloadSpeech, speak, useStopSpeechOnLeave } from '../lib/tts/ttsClient'
import { learnNotes } from '../data/learnNotes'
import { day1Mission } from '../data/missions/day1'
import { useGameStore } from '../store/gameStore'
import './LearnBoard.css'

/** 화면 전환이 끝난 뒤에 읽기 시작합니다. */
const AUTO_SPEAK_DELAY_MS = 350

const PLANE_PATH =
  'M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z'
const PLANE_TITLE_PATH =
  'M2.5 19h19v2h-19zM22 9.7c-.2-.8-1-1.3-1.8-1.1l-5.3 1.4-6.9-6.4-1.9.5 4.1 7.2-5 1.3-2-1.5-1.4.4 2.6 4.5 16.5-4.4c.8-.3 1.3-1.1 1.1-1.9z'
const HOUSE_PATH = 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z'
const KEY_PATH =
  'M12.65 10A5.99 5.99 0 0 0 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6a5.99 5.99 0 0 0 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z'

function SpeakerIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" />
    </svg>
  )
}

export function LearnPage() {
  useStopSpeechOnLeave()
  const navigate = useNavigate()
  const mission = useGameStore((state) => state.mission)
  const goToStep = useGameStore((state) => state.goToStep)
  const [index, setIndex] = useState(0)
  const [seen, setSeen] = useState(0)

  const activeMission = mission ?? day1Mission
  const expressions = activeMission.expressions
  const safeIndex = Math.min(index, Math.max(expressions.length - 1, 0))
  const current = expressions[safeIndex]
  const note = current ? learnNotes[current.en] : undefined
  const board = activeMission.learnBoard ?? { title: 'ARRIVALS', from: 'SEOUL', to: 'AUCKLAND', style: 'plane' as const }
  const isHouse = board.style === 'house'
  const isLast = safeIndex >= expressions.length - 1
  const progress = expressions.length > 1 ? safeIndex / (expressions.length - 1) : 1
  const currentText = current?.en

  // 표현이 바뀔 때마다 바로 읽어 줍니다.
  useEffect(() => {
    if (!currentText) return
    const timer = window.setTimeout(() => void speak('study', currentText), AUTO_SPEAK_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [currentText])

  // 다음 표현이 기다림 없이 나오도록 음성을 미리 받아 둡니다.
  useEffect(() => {
    void preloadSpeech('study', expressions.map((item) => item.en))
  }, [expressions])

  function listen() {
    if (currentText) void speak('study', currentText)
  }

  function go(next: number) {
    const target = Math.max(0, Math.min(next, expressions.length - 1))
    if (target === safeIndex) {
      listen()
      return
    }
    setIndex(target)
    setSeen((value) => Math.max(value, target))
  }

  /** 바로 전 화면(같은 나라의 장소 선택)으로 돌아갑니다. */
  function goToPlaces() {
    navigate('/home', { state: { countryId: activeMission.country?.id ?? 'new-zealand' } })
  }

  function startExplore() {
    goToStep('explore')
    if (useGameStore.getState().step === 'explore') {
      navigate('/explore')
    }
  }

  return (
    <main className="arrivals-screen">
      <div className="arrivals-frame" style={{ '--progress': progress, '--rows': expressions.length } as CSSProperties}>
        <header className="arrivals-route">
          <button type="button" className="arrivals-back" aria-label="Back to places" onClick={goToPlaces}>
            ←
          </button>
          <span>{board.from}</span>
          <div className={`arrivals-track${isHouse ? ' arrivals-track--house' : ''}`} aria-hidden="true">
            <div className="arrivals-track-done" />
            <svg viewBox="0 0 24 24">
              <path d={isHouse ? HOUSE_PATH : PLANE_PATH} />
            </svg>
          </div>
          <span>{board.to}</span>
        </header>

        <div className="arrivals-body">
          <section className="arrivals-board" aria-label="Phrases">
            <div className="arrivals-board-head">
              <div className="arrivals-title">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={isHouse ? KEY_PATH : PLANE_TITLE_PATH} />
                </svg>
                <h1 aria-label={board.title}>
                  {board.title.split('').map((letter, i) => (
                    <span key={i} aria-hidden="true">
                      {letter}
                    </span>
                  ))}
                </h1>
              </div>
              <p>
                {safeIndex + 1} / {expressions.length}
              </p>
            </div>
            <div className="arrivals-rows">
              {expressions.map((item, i) => {
                const on = i === safeIndex
                const done = !on && i <= seen
                return (
                  <button
                    key={item.en}
                    type="button"
                    className={`arrivals-row${on ? ' is-now' : ''}`}
                    aria-current={on ? 'true' : undefined}
                    onClick={() => go(i)}
                  >
                    <span className="arrivals-no">{String(i + 1).padStart(2, '0')}</span>
                    <span className="arrivals-en">{item.en}</span>
                    <span className="arrivals-check" aria-hidden="true">
                      {done ? '✓' : ''}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {current ? (
            <section className="arrivals-card" aria-live="polite">
              <div className="arrivals-card-top">
                {note ? (
                  <span className={`arrivals-badge arrivals-badge--${note.who}`}>
                    {note.who === 'you' ? 'You say' : note.who === 'host' ? 'Host says' : 'Officer asks'}
                  </span>
                ) : (
                  <span />
                )}
                <button type="button" className="arrivals-listen" aria-label="Listen to the phrase" onClick={listen}>
                  <SpeakerIcon />
                </button>
              </div>
              <div className="arrivals-focus">
                <h2>
                  {current.en.split(' ').map((word, i) => (
                    <span key={i} className={note?.keys.includes(word) ? 'is-key' : undefined}>
                      {word}
                    </span>
                  ))}
                </h2>
                <p className="arrivals-ko">{current.ko}</p>
                <p className="arrivals-usage">{current.usage}</p>
              </div>
              {note ? (
                <dl className="arrivals-words">
                  {note.words.map((word) => (
                    <div key={word.en}>
                      <dt>{word.en}</dt>
                      <dd>{word.ko}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <div className="arrivals-controls">
                <button type="button" className="arrivals-prev" disabled={safeIndex === 0} onClick={() => go(safeIndex - 1)}>
                  ← Back
                </button>
                <button type="button" className="arrivals-next" onClick={() => (isLast ? startExplore() : go(safeIndex + 1))}>
                  {isLast ? 'Land and start →' : 'Next phrase →'}
                </button>
              </div>
            </section>
          ) : (
            <section className="arrivals-card">
              <p className="arrivals-usage">No phrases to learn yet.</p>
            </section>
          )}
        </div>
      </div>
    </main>
  )
}
