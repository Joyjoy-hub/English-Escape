import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../../appPortal'
import type { ExitScene } from '../../types/mission'
import { speak, stopSpeaking } from '../../lib/tts/ttsClient'
import '../hotspot-modal.css'

type ExitAnnouncementModalProps = {
  scene: ExitScene
  isOpen: boolean
  onClose: () => void
  /** 방송을 들었거나 글로 확인했을 때 알려 줍니다. */
  onHeard: () => void
}

export function ExitAnnouncementModal({ scene, isOpen, onClose, onHeard }: ExitAnnouncementModalProps) {
  const [scriptVisible, setScriptVisible] = useState(false)

  useEffect(() => {
    if (!isOpen) {
      setScriptVisible(false)
      return
    }
    return stopSpeaking
  }, [isOpen])

  if (!isOpen) return null

  function play() {
    onHeard()
    // 소리를 낼 수 없으면 글로 보여 줍니다.
    void speak('announcer', scene.announcement.text).then((result) => {
      if (result === 'failed' || result === 'muted') setScriptVisible(true)
    })
  }

  return createPortal(
    <div className="hotspot-modal-backdrop" onClick={onClose}>
      <div
        className="hotspot-modal-panel modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-announce-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="hotspot-modal-header">
          <h2 id="exit-announce-title">{scene.announcement.title}</h2>
          <button type="button" className="hotspot-modal-close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="hotspot-modal-body">
          <button type="button" className="hotspot-modal-action" onClick={play}>
            ▶ Listen
          </button>
          <button
            type="button"
            className="hotspot-modal-action"
            onClick={() => {
              setScriptVisible(true)
              onHeard()
            }}
          >
            Show text
          </button>
          {scriptVisible ? (
            <p className="hotspot-modal-passage" role="status">
              {scene.announcement.text}
            </p>
          ) : null}
        </div>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}