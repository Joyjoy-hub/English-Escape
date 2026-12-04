import { useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import type { SceneDeduction } from '../types/mission'
import './hotspot-modal.css'

type DeductionModalProps = {
  deduction: SceneDeduction | null
  onClose: () => void
  onSolved: () => void
}

/** 모은 단서 두 개를 나란히 놓고 비교해 결론을 내리는 팝업 */
export function DeductionModal({ deduction, onClose, onSolved }: DeductionModalProps) {
  const [solved, setSolved] = useState(false)
  const [wrongId, setWrongId] = useState<string | null>(null)

  if (!deduction) return null

  function choose(choiceId: string) {
    if (!deduction || solved) return
    if (choiceId === deduction.answer) {
      setSolved(true)
      setWrongId(null)
      onSolved()
      return
    }
    setWrongId(choiceId)
  }

  return createPortal(
    <div className="hotspot-modal-backdrop" onClick={onClose}>
      <div
        className="hotspot-modal-panel modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="deduction-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="hotspot-modal-header">
          <h2 id="deduction-modal-title">{deduction.title}</h2>
          <button type="button" className="hotspot-modal-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="hotspot-modal-body">
          <div className="deduction-compare">
            <div className="deduction-card">
              <p className="hotspot-modal-caption">{deduction.left.label}</p>
              <p className="deduction-text">{deduction.left.text}</p>
            </div>
            <span className="deduction-vs" aria-hidden="true">
              ≠ ?
            </span>
            <div className="deduction-card">
              <p className="hotspot-modal-caption">{deduction.right.label}</p>
              <p className="deduction-text">{deduction.right.text}</p>
            </div>
          </div>
          <p className="hotspot-modal-question">{deduction.question}</p>
          <div className="hotspot-modal-choices">
            {deduction.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={
                  choice.id === wrongId
                    ? 'hotspot-modal-choice is-wrong'
                    : solved && choice.id === deduction.answer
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
          {wrongId && !solved ? (
            <p className="hotspot-modal-feedback" role="status">
              Look at the two names again!
            </p>
          ) : null}
          {solved ? (
            <div className="hotspot-modal-feedback is-success" role="status">
              <strong>{deduction.conclusion}</strong>
              <br />
              {deduction.conclusionKo}
            </div>
          ) : null}
          {solved ? (
            <button type="button" className="deduction-ok" onClick={onClose}>
              OK →
            </button>
          ) : null}
        </div>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
