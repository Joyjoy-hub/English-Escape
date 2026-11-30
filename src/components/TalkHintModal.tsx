import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import { useGameStore } from '../store/gameStore'
import './SurvivalKitModal.css'
import './TalkHintModal.css'

type TalkHintModalProps = {
  isOpen: boolean
  onClose: () => void
  hint: string
}

export function TalkHintModal({ isOpen, onClose, hint }: TalkHintModalProps) {
  const mission = useGameStore((state) => state.mission)
  const countryName = mission?.country.name ?? 'New Zealand'

  if (!isOpen) return null

  return createPortal(
    <div className="talk-hint-backdrop survival-kit-backdrop" onClick={onClose}>
      <div
        className="survival-kit-journal talk-hint-journal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="talk-hint-title"
        onClick={(event) => event.stopPropagation()}
      >
        <aside className="survival-kit-spine">
          <div className="survival-kit-tag">
            <span className="survival-kit-tag-icon" aria-hidden="true">
              ✈
            </span>
            <p id="talk-hint-title" className="survival-kit-tag-title">
              Survival Kit
            </p>
            <p className="survival-kit-tag-sub">여행 영어 가이드</p>
          </div>

          <div className="talk-hint-spine-note" aria-hidden="true">
            <span className="talk-hint-spine-note-icon">🔍</span>
            <span>Hint</span>
          </div>

          <div className="survival-kit-polaroid" aria-hidden="true">
            <span className="survival-kit-polaroid-pin" />
            <div className="survival-kit-polaroid-photo">{countryName.toUpperCase()}</div>
            <p className="survival-kit-polaroid-label">{countryName}</p>
          </div>
        </aside>

        <section className="survival-kit-page">
          <button type="button" className="survival-kit-close-x" aria-label="Close" onClick={onClose}>
            ×
          </button>

          <div className="survival-kit-stamp" aria-hidden="true">
            IMMIGRATION
            <span>✈</span>
          </div>

          <header className="survival-kit-page-head">
            <h2 className="survival-kit-page-title">
              <span aria-hidden="true">📋</span>
              Hint
            </h2>
            <p className="survival-kit-page-intro">Check your arrival card for the answer.</p>
          </header>

          <div className="survival-kit-scroll">
            <div className="survival-kit-memo">
              <div className="survival-kit-memo-box talk-hint-memo">{hint}</div>
            </div>
          </div>
        </section>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}