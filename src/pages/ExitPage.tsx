import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'

import { ExitAnnouncementModal } from '../components/exit/ExitAnnouncementModal'
import { ExitDoor } from '../components/exit/ExitDoor'
import { ExitKeypadModal } from '../components/exit/ExitKeypadModal'
import { ExploreSettingsModal } from '../components/ExploreSettingsModal'
import { SurvivalKitModal } from '../components/SurvivalKitModal'
import { day1Mission } from '../data/missions/day1'
import { resolveMission } from '../data/missions/resolveMission'
import { collectExitImageUrls, doorZoomCenter } from '../lib/exitScene'
import { preloadImages, runPageTransition } from '../store/pageTransitionStore'
import { usePageTransitionStore } from '../store/pageTransitionStore'
import { useGameStore } from '../store/gameStore'
import type { ExitSceneObject } from '../types/mission'
import '../components/CompositeExplore.css'
import './ExitPage.css'

const DOOR_OPEN_MS = 1000
const ZOOM_MS = 800

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export function ExitPage() {
  const storedMission = useGameStore((state) => state.mission)
  const step = useGameStore((state) => state.step)
  const goToStep = useGameStore((state) => state.goToStep)
  const useHint = useGameStore((state) => state.useHint)
  const navigate = useNavigate()

  const mission = !storedMission || storedMission.id === day1Mission.id ? day1Mission : resolveMission(storedMission)
  const scene = mission.exit.scene

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [kitOpen, setKitOpen] = useState(false)
  const [announceOpen, setAnnounceOpen] = useState(false)
  const [keypadOpen, setKeypadOpen] = useState(false)
  const [doorOpen, setDoorOpen] = useState(false)
  const [hintSign, setHintSign] = useState(false)
  const [status, setStatus] = useState('')
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null)
  const [warmLight, setWarmLight] = useState(false)
  const [finishing, setFinishing] = useState(false)

  const doors = useMemo(
    () => (scene?.objects.filter((o) => o.kind === 'door') ?? []) as ExitSceneObject[],
    [scene],
  )
  const correctDoor = useMemo(
    () => doors.find((d) => d.number === scene?.correctDoor) ?? null,
    [doors, scene?.correctDoor],
  )

  useEffect(() => {
    if (!scene) return
    void preloadImages(collectExitImageUrls(scene.backgroundImage, scene.objects))
    setStatus(scene.copy.idle)
  }, [scene])

  useEffect(() => {
    if (step === 'result') {
      navigate('/result', { replace: true })
    }
  }, [navigate, step])

  useEffect(() => {
    if (!hintSign) return
    const timer = window.setTimeout(() => setHintSign(false), 1800)
    return () => window.clearTimeout(timer)
  }, [hintSign])

  const finishSuccess = useCallback(async () => {
    if (!scene || !correctDoor || finishing) return
    setFinishing(true)
    const store = usePageTransitionStore.getState()
    store.begin()
    setKeypadOpen(false)

    goToStep('result')

    setDoorOpen(true)
    setStatus(scene.copy.success)

    const reduced = prefersReducedMotion()
    await sleep(reduced ? 200 : DOOR_OPEN_MS)

    if (reduced) {
      await runPageTransition(
        () => {
          navigate('/result', { replace: true })
        },
        undefined,
        { alreadyLocked: true },
      )
      store.end()
      setFinishing(false)
      return
    }

    const center = doorZoomCenter(correctDoor)
    setZoomOrigin(center)
    setWarmLight(true)
    await sleep(ZOOM_MS)

    await runPageTransition(
      () => {
        navigate('/result', { replace: true })
      },
      undefined,
      { alreadyLocked: true },
    )
    store.end()
    setFinishing(false)
  }, [correctDoor, finishing, goToStep, navigate, scene])

  if (!scene) {
    return null
  }

  const exitScene = scene
  const propObjects = exitScene.objects.filter((o) => o.kind !== 'door')

  function objectStyle(obj: ExitSceneObject): CSSProperties {
    return {
      left: `${obj.leftPercent}%`,
      top: `${obj.topPercent}%`,
      width: `${obj.widthPercent}%`,
    }
  }

  function handleDoorClick(door: ExitSceneObject) {
    if (finishing) return
    if (doorOpen && door.number === exitScene.correctDoor) {
      setStatus(exitScene.copy.success)
      return
    }
    setStatus(exitScene.copy.lockedDoor)
  }

  function handleHint() {
    if (finishing) return
    useHint()
    setHintSign(true)
    setStatus(exitScene.copy.hintStatus)
  }

  function handleKeypadOpen() {
    if (finishing) return
    if (doorOpen) {
      setStatus(exitScene.copy.alreadyOpen ?? exitScene.copy.success)
      return
    }
    setKeypadOpen(true)
  }

  const stageStyle: CSSProperties | undefined = zoomOrigin
    ? {
        ['--exit-zoom-x' as string]: `${zoomOrigin.x}%`,
        ['--exit-zoom-y' as string]: `${zoomOrigin.y}%`,
      }
    : undefined

  return (
    <div className="explore-screen explore-screen--gallery explore-screen--composite exit-screen">
      <div
        className={[
          'explore-stage-16x9',
          'exit-stage',
          zoomOrigin ? 'exit-stage--zoom' : '',
          warmLight ? 'exit-stage--warm' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={stageStyle}
      >
        <img className="exit-bg" src={exitScene.backgroundImage} alt="Airport exit" />
        {doors.map((door) => (
          <ExitDoor
            key={door.id}
            door={door}
            isOpen={doorOpen && door.number === exitScene.correctDoor}
            onClick={() => handleDoorClick(door)}
          />
        ))}
        {propObjects.map((obj) => (
          <button
            key={obj.id}
            type="button"
            className={[
              'exit-obj',
              obj.id === 'exit-sign' && hintSign ? 'is-hint' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={objectStyle(obj)}
            aria-label={obj.label}
            onClick={() => {
              if (obj.kind === 'sign') setAnnounceOpen(true)
              if (obj.kind === 'keypad') handleKeypadOpen()
            }}
          >
            <img src={obj.image} alt="" />
          </button>
        ))}

        <header className="explore-gallery-hud composite-hud exit-hud">
          <div className="exit-hud-spacer" aria-hidden="true" />
          <div className="explore-gallery-hud-actions">
            <button
              type="button"
              className="explore-hint-button explore-hint-button--gallery composite-hud-chip composite-hud-icon-btn"
              aria-label="Hint"
              onClick={handleHint}
            >
              <svg className="composite-hud-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="5.75" />
                <path d="M15.25 15.25 20 20" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              className="explore-settings-button explore-settings-button--gallery composite-hud-chip composite-hud-icon-btn"
              aria-label="Settings"
              onClick={() => setSettingsOpen(true)}
            >
              <svg className="composite-hud-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.07 7.07 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 1h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.58.22-1.13.52-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.02a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.14.24.43.34.69.22l2.39-.96c.5.42 1.05.72 1.63.94l.36 2.54c.05.28.27.48.49.48h3.8c.22 0 .44-.2.49-.48l.36-2.54c.58-.22 1.13-.52 1.63-.94l2.39.96c.26.12.55.02.69-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" />
              </svg>
            </button>
          </div>
        </header>

        <div className="exit-status-bar" role="status">
          {status}
        </div>
      </div>

      <ExitAnnouncementModal scene={exitScene} isOpen={announceOpen} onClose={() => setAnnounceOpen(false)} />
      <ExitKeypadModal
        scene={exitScene}
        isOpen={keypadOpen}
        disabled={finishing || doorOpen}
        onClose={() => setKeypadOpen(false)}
        onCorrect={() => void finishSuccess()}
      />
      <SurvivalKitModal isOpen={kitOpen} onClose={() => setKitOpen(false)} />
      <ExploreSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onOpenSurvivalKit={() => {
          setSettingsOpen(false)
          setKitOpen(true)
        }}
      />
    </div>
  )
}