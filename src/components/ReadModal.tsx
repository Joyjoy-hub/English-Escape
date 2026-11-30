import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'

import type { ClueId, ReadHotspot } from '../types/mission'
import { QuizHints } from './QuizHints'
import './hotspot-modal.css'

type ReadModalProps = {
  hotspot: ReadHotspot | null
  onClose: () => void
  onCollect: (clueId: ClueId, value: string) => void
}

export function ReadModal({ hotspot, onClose, onCollect }: ReadModalProps) {
  const [solved, setSolved] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [wrongId, setWrongId] = useState<string | null>(null)

  useEffect(() => {
    setSolved(false)
    setFeedback(null)
    setWrongId(null)
  }, [hotspot?.id])

  if (!hotspot) return null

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
    setFeedback('Not quite. Try again!')
  }

  return createPortal(
    <div className="hotspot-modal-backdrop" onClick={onClose}>
      <div
        className="hotspot-modal-panel modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="read-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="hotspot-modal-header">
          <h2 id="read-modal-title">{hotspot.label}</h2>
          <button type="button" className="hotspot-modal-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="hotspot-modal-body">
          <p className="hotspot-modal-caption">{hotspot.id === 'arrival-card' ? 'Document' : 'Notice'}</p>
          <p className="hotspot-modal-passage">{hotspot.text}</p>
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
