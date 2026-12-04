import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import type { InfoHotspot } from '../types/mission'
import './hotspot-modal.css'
import './InfoModal.css'

type InfoModalProps = {
  hotspot: InfoHotspot | null
  onClose: () => void
}

/** 단서는 아니지만 장면 속 안내문으로 읽어 보는 공지 카드 */
export function InfoModal({ hotspot, onClose }: InfoModalProps) {
  if (!hotspot) return null

  return createPortal(
    <div className="hotspot-modal-backdrop" onClick={onClose}>
      <div
        className="notice-card modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-label={hotspot.label}
        onClick={(event) => event.stopPropagation()}
      >
        <span className="notice-card__pin" aria-hidden="true" />
        <div className="notice-card__frame">
          <p className="notice-card__heading">NOTICE</p>
          <p className="notice-card__rule" aria-hidden="true">
            ✦
          </p>
          <p className="notice-card__text">{hotspot.text}</p>
        </div>
        <button type="button" className="notice-card__close" onClick={onClose}>
          Close
        </button>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
