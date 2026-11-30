import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'

import type { ClueId, ListenHotspot } from '../types/mission'
import { QuizHints } from './QuizHints'
import './hotspot-modal.css'

type ListenModalProps = {
  hotspot: ListenHotspot | null
  onClose: () => void
  onCollect: (clueId: ClueId, value: string) => void
}

function speakEnglish(text: string) {
  if (!('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
  return true
}

export function ListenModal({ hotspot, onClose, onCollect }: ListenModalProps) {
  const [solved, setSolved] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [wrongId, setWrongId] = useState<string | null>(null)
  const [speechError, setSpeechError] = useState<string | null>(null)

  useEffect(() => {
    setSolved(false)
    setFeedback(null)
    setWrongId(null)
    setSpeechError(null)
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [hotspot?.id])

  if (!hotspot) return null

  function play() {
    if (!hotspot) return
    if (!speakEnglish(hotspot.text)) {
      setSpeechError('This browser cannot play the audio.')
    }
  }

  function choose(choiceId: string) {
    if (!hotspot || solved) return
    if (choiceId === hotspot.answer) {
      setSolved(true)
      setWrongId(null)
      setFeedback(`Correct! You found clue ${hotspot.clueValue}.`)
      onCollect(hotspot.clueId, hotspot.clueValue)
      return
    }
    setWrongId(choiceId)
    setFeedback('Not quite. Listen again!')
  }

  return createPortal(
    <div className="hotspot-modal-backdrop" onClick={onClose}>
      <div
        className="hotspot-modal-panel modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="listen-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="hotspot-modal-header">
          <h2 id="listen-modal-title">{hotspot.label}</h2>
          <button type="button" className="hotspot-modal-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="hotspot-modal-body">
          <p className="hotspot-modal-caption">Announcement</p>
          <button type="button" className="hotspot-modal-action" onClick={play}>
            ▶ Listen
          </button>
          {speechError ? (
            <p className="hotspot-modal-feedback" role="status">
              {speechError}
            </p>
          ) : null}
          <p className="hotspot-modal-caption">Question</p>
          <p className="hotspot-modal-question">{hotspot.question}</p>
          <QuizHints key={hotspot.id} hints={hotspot.hints} />
          <div className="hotspot-modal-choices">
            {hotspot.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={
                  choice.id === wrongId
                    ? 'hotspot-modal-choice is-wrong'
                    : solved && choice.id === hotspot.answer
                      ? 'hotspot-modal-choice is-correct'
                      : 'hotspot-modal-choice'
                }
                disabled={solved}
                onClick={() => choose(choice.id)}
              >
                {choice.text}
              </button>
            ))}
          </div>
          {feedback ? (
            <p className={solved ? 'hotspot-modal-feedback is-success' : 'hotspot-modal-feedback'} role="status">
              {feedback}
            </p>
          ) : null}
        </div>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
