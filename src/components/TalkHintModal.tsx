import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import './TalkHintModal.css'

type TalkHintModalProps = {
  isOpen: boolean
  onClose: () => void
  hint: string
}

export function TalkHintModal({ isOpen, onClose, hint }: TalkHintModalProps) {
  if (!isOpen) return null

  return createPortal(
    <div className="talk-hint-backdrop" onClick={onClose}>
      <div
        className="talk-hint-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="talk-hint-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="talk-hint-title" className="talk-hint-title">
          Hint
        </h2>
        <p className="talk-hint-body">{hint}</p>
        <button type="button" className="talk-hint-close talk-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}