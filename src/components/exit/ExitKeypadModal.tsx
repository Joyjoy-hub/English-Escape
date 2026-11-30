import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../../appPortal'
import type { ExitScene } from '../../types/mission'
import '../hotspot-modal.css'
import './ExitKeypadModal.css'

type ExitKeypadModalProps = {
  scene: ExitScene
  isOpen: boolean
  disabled: boolean
  onClose: () => void
  onCorrect: () => void
}

export function ExitKeypadModal({ scene, isOpen, disabled, onClose, onCorrect }: ExitKeypadModalProps) {
  const [feedback, setFeedback] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen) setFeedback(null)
  }, [isOpen])

  if (!isOpen) return null

  const title = scene.copy.keypadTitle ?? 'Which door?'

  function choose(value: number) {
    if (disabled) return
    if (value === scene.correctDoor) {
      onCorrect()
      return
    }
    setFeedback(scene.copy.wrongKeypad)
  }

  return createPortal(
    <div className="hotspot-modal-backdrop" onClick={onClose}>
      <div
        className="hotspot-modal-panel modal-pop-in exit-keypad-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-keypad-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="hotspot-modal-header">
          <h2 id="exit-keypad-title">{title}</h2>
          <button type="button" className="hotspot-modal-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="hotspot-modal-body exit-keypad-body">
          <div className="exit-keypad-grid">
            {scene.keypadChoices.map((n) => (
              <button
                key={n}
                type="button"
                className="exit-keypad-num"
                disabled={disabled}
                onClick={() => choose(n)}
              >
                {n}
              </button>
            ))}
          </div>
          {feedback ? (
            <p className="hotspot-modal-feedback" role="status">
              {feedback}
            </p>
          ) : null}
        </div>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}