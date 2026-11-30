import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../../appPortal'
import type { ExitScene } from '../../types/mission'
import '../hotspot-modal.css'

type ExitAnnouncementModalProps = {
  scene: ExitScene
  isOpen: boolean
  onClose: () => void
}

function speakAnnouncement(text: string, lang: string) {
  if (!('speechSynthesis' in window)) return false
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  utterance.rate = 0.85
  window.speechSynthesis.speak(utterance)
  return true
}

export function ExitAnnouncementModal({ scene, isOpen, onClose }: ExitAnnouncementModalProps) {
  const [scriptVisible, setScriptVisible] = useState(false)
  const lang = scene.announcement.speechLang ?? 'en-NZ'

  useEffect(() => {
    if (!isOpen) {
      setScriptVisible(false)
      return
    }
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [isOpen])

  if (!isOpen) return null

  function play() {
    if (!speakAnnouncement(scene.announcement.text, lang)) {
      setScriptVisible(true)
    }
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
          <button type="button" className="hotspot-modal-action" onClick={() => setScriptVisible(true)}>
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