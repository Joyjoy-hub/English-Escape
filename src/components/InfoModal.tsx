import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import type { InfoHotspot } from '../types/mission'
import './hotspot-modal.css'

type InfoModalProps = {
  hotspot: InfoHotspot | null
  onClose: () => void
}

/** 단서는 아니지만 영어 표현을 알려 주는 안내문 팝업 */
export function InfoModal({ hotspot, onClose }: InfoModalProps) {
  if (!hotspot) return null

  return createPortal(
    <div className="hotspot-modal-backdrop" onClick={onClose}>
      <div
        className="hotspot-modal-panel modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="hotspot-modal-header">
          <h2 id="info-modal-title">{hotspot.label}</h2>
          <button type="button" className="hotspot-modal-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="hotspot-modal-body">
          <p className="hotspot-modal-caption">Notice</p>
          <p className="hotspot-modal-passage">{hotspot.text}</p>
          <p className="hotspot-modal-caption">뜻</p>
          <p className="hotspot-modal-question">{hotspot.ko}</p>
          {hotspot.note ? <p className="hotspot-modal-feedback is-success">{hotspot.note}</p> : null}
        </div>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
