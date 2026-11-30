import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import type { CollectedClue } from '../store/gameStore'
import type { LockHotspot } from '../types/mission'
import { DrawerCodeDial, digitsToCode } from './DrawerCodeDial'
import './DrawerUnlockModal.css'
import './hotspot-modal.css'

const UNLOCKED_MS = 800

const COPY = {
  titleLocked: 'Locked Drawer',
  titleOpen: 'The drawer is open!',
  subtitleLocked: 'Desk number, months of stay, group number.',
  subtitleOpen: 'You found your documents for immigration.',
  close: 'Close',
  open: 'Open',
  needClues: 'Collect all three clues before you can unlock the drawer.',
  wrongCode: 'Wrong code. Try again.',
  unlocked: 'Unlocked!',
  cta: 'Show your documents to the airport staff →',
  passport: 'PASSPORT',
  arrivalCardTitle: 'ARRIVAL CARD',
  arrivalCardBody: 'Purpose: Study',
  arrivalCardStay: 'Stay: 3 months',
  homestayTitle: 'HOMESTAY LETTER',
  homestayBody: 'Your room is ready.',
  homestayWelcome: 'Welcome!',
} as const

const DEFAULT_DIGITS: [number, number, number] = [0, 0, 0]

const PassportGlobe = () => (
  <svg width="52" height="52" viewBox="0 0 52 52" fill="none" stroke="#e0bd78" strokeWidth="2" aria-hidden="true">
    <circle cx="26" cy="26" r="22" />
    <ellipse cx="26" cy="26" rx="10" ry="22" />
    <path d="M4 26h44M8 14h36M8 38h36" />
  </svg>
)

type DrawerUnlockModalProps = {
  hotspot: LockHotspot | null
  clues: CollectedClue[]
  alreadyUnlocked: boolean
  onClose: () => void
  onUnlock: (lockId: string) => void
  onGoToDialogue: () => void | Promise<void>
}

export function DrawerUnlockModal({
  hotspot,
  clues,
  alreadyUnlocked,
  onClose,
  onUnlock,
  onGoToDialogue,
}: DrawerUnlockModalProps) {
  const [showDocuments, setShowDocuments] = useState(alreadyUnlocked)
  const [showUnlockedSplash, setShowUnlockedSplash] = useState(false)
  const [digits, setDigits] = useState<[number, number, number]>(DEFAULT_DIGITS)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [shakeDial, setShakeDial] = useState(false)
  const [openDisabled, setOpenDisabled] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [docAnimKey, setDocAnimKey] = useState(0)
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!hotspot) return
    if (unlockTimerRef.current) {
      clearTimeout(unlockTimerRef.current)
      unlockTimerRef.current = null
    }
    setDigits(DEFAULT_DIGITS)
    setFeedback(null)
    setShakeDial(false)
    setOpenDisabled(false)
    setTransitioning(false)
    setShowUnlockedSplash(false)
    setShowDocuments(alreadyUnlocked)
  }, [hotspot?.id])

  useEffect(() => {
    if (!shakeDial) return
    const timer = window.setTimeout(() => setShakeDial(false), 380)
    return () => window.clearTimeout(timer)
  }, [shakeDial])

  useEffect(() => {
    if (showDocuments) setDocAnimKey((key) => key + 1)
  }, [showDocuments])

  if (!hotspot) return null

  const ready = hotspot.requires.every((clueId) => clues.some((clue) => clue.id === clueId))

  function tryUnlock() {
    if (!hotspot || !ready || showDocuments || showUnlockedSplash || openDisabled) return
    const code = digitsToCode(digits)
    const answer = String(hotspot.answer)
    if (code !== answer) {
      setFeedback(COPY.wrongCode)
      setShakeDial(true)
      return
    }
    onUnlock(hotspot.id)
    setFeedback(COPY.unlocked)
    setOpenDisabled(true)
    setShowUnlockedSplash(true)
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    unlockTimerRef.current = setTimeout(() => {
      setShowUnlockedSplash(false)
      setShowDocuments(true)
      unlockTimerRef.current = null
    }, UNLOCKED_MS)
  }

  async function handleCta() {
    if (transitioning) return
    setTransitioning(true)
    try {
      await onGoToDialogue()
    } finally {
      setTransitioning(false)
      onClose()
    }
  }

  const showCodePanel = !showDocuments

  return createPortal(
    <div className="hotspot-modal-backdrop drawer-unlock-backdrop" onClick={onClose}>
      <div
        className="drawer-panel modal-pop-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-unlock-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="drawer-panel-close" onClick={onClose}>
          {COPY.close}
        </button>

        {showCodePanel ? (
          <>
            <h2 id="drawer-unlock-title">{COPY.titleLocked}</h2>
            <p className="drawer-panel-lead">{COPY.subtitleLocked}</p>
            {ready ? (
              <>
                {!showUnlockedSplash ? (
                  <DrawerCodeDial
                    digits={digits}
                    shake={shakeDial}
                    disabled={openDisabled}
                    onChange={(next) => {
                      setDigits(next)
                      setFeedback(null)
                    }}
                  />
                ) : null}
                <p className="drawer-panel-fb drawer-panel-fb--splash" role="status">
                  {feedback ?? ''}
                </p>
                {!showUnlockedSplash ? (
                  <button type="button" className="drawer-panel-action" disabled={openDisabled} onClick={tryUnlock}>
                    {COPY.open}
                  </button>
                ) : null}
              </>
            ) : (
              <p className="drawer-panel-fb" role="status">
                {COPY.needClues}
              </p>
            )}
          </>
        ) : (
          <>
            <h2 id="drawer-unlock-title">{COPY.titleOpen}</h2>
            <p className="drawer-panel-lead">{COPY.subtitleOpen}</p>
            <div key={docAnimKey} className="drawer-cavity">
              <div className="drawer-items">
                <div className="drawer-item drawer-passport">
                  <span>{COPY.passport}</span>
                  <PassportGlobe />
                </div>
                <div className="drawer-item drawer-paper">
                  <b>{COPY.arrivalCardTitle}</b>
                  <br />
                  {COPY.arrivalCardBody}
                  <br />
                  {COPY.arrivalCardStay}
                </div>
                <div className="drawer-item drawer-paper">
                  <b>{COPY.homestayTitle}</b>
                  <br />
                  {COPY.homestayBody}
                  <br />
                  {COPY.homestayWelcome}
                </div>
              </div>
              <div className="drawer-front" aria-hidden="true" />
            </div>
            <button type="button" className="drawer-panel-action" disabled={transitioning} onClick={() => void handleCta()}>
              {COPY.cta}
            </button>
          </>
        )}
      </div>
    </div>,
    getAppPortalRoot(),
  )
}