import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import './TalkHintModal.css'

type TalkHintModalProps = {
  isOpen: boolean
  onClose: () => void
  hint: string
}

/** information-board.html 디자인의 힌트 창 */
export function TalkHintModal({ isOpen, onClose, hint }: TalkHintModalProps) {
  if (!isOpen) return null

  return createPortal(
    <div className="talk-hint-backdrop" onClick={onClose}>
      <div
        className="talk-hint-board"
        role="dialog"
        aria-modal="true"
        aria-labelledby="talk-hint-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="talk-hint-header">
          <span className="talk-hint-stamp" aria-hidden="true">
            ✈
          </span>
          <h2 id="talk-hint-title">Hint</h2>
          <button type="button" className="talk-hint-close" onClick={onClose}>
            Close ×
          </button>
        </header>
        <span className="talk-hint-label">Notice</span>
        <p className="talk-hint-body">{hint}</p>
        <svg className="talk-hint-decor" viewBox="0 0 620 48" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 35 Q130 55 270 34 L380 8 420 30 470 2 540 34 620 20 V48 H0Z" />
        </svg>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
