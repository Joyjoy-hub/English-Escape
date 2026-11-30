import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'

import { ExitAnnouncementModal } from '../components/exit/ExitAnnouncementModal'
import { ExitDoor } from '../components/exit/ExitDoor'
import { ExitKeypadModal } from '../components/exit/ExitKeypadModal'
import { ExploreSettingsModal } from '../components/ExploreSettingsModal'
import { HudHintButton, HudSettingsButton } from '../components/MissionHudIconButtons'
import { SurvivalKitModal } from '../components/SurvivalKitModal'
import { day1Mission } from '../data/missions/day1'
import { resolveMission } from '../data/missions/resolveMission'
import { collectExitImageUrls, doorZoomCenter } from '../lib/exitScene'
import { preloadImages, runPageTransition } from '../store/pageTransitionStore'
import { useGameStore } from '../store/gameStore'
import type { ExitSceneObject } from '../types/mission'
import '../components/CompositeExplore.css'
import './ExitPage.css'

const DOOR_OPEN_MS = 1000
const ZOOM_MS = 800

// 안내방송을 듣고 키패드에 번호를 눌러야만 문이 열립니다.
const LISTEN_FIRST = 'Listen to the announcement first. Tap the EXIT sign!'
const USE_KEYPAD = 'The doors are locked. Enter your door number on the keypad.'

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
  const [heard, setHeard] = useState(false)
  const [doorOpen, setDoorOpen] = useState(false)
  const [hintSign, setHintSign] = useState(false)
  const [status, setStatus] = useState('')
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null)
  const [warmLight, setWarmLight] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [celebrate, setCelebrate] = useState(false)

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
    setKeypadOpen(false)
    setDoorOpen(true)
    setStatus(scene.copy.success)

    const reduced = prefersReducedMotion()
    await sleep(reduced ? 200 : DOOR_OPEN_MS)

    if (!reduced) {
      setZoomOrigin(doorZoomCenter(correctDoor))
      setWarmLight(true)
      await sleep(ZOOM_MS)
    }

    // 축하 팝업의 Continue를 누를 때 결과 단계로 넘어갑니다.
    setCelebrate(true)
  }, [correctDoor, finishing, scene])

  async function goToResult() {
    await runPageTransition(() => {
      goToStep('result')
      navigate('/result', { replace: true })
    })
  }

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
    // 어느 문을 눌러도 같은 안내를 보여 정답이 드러나지 않게 합니다.
    setStatus(heard ? USE_KEYPAD : LISTEN_FIRST)
    if (!heard) setHintSign(true)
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
    if (!heard) {
      setStatus(LISTEN_FIRST)
      setHintSign(true)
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
          <div className="explore-gallery-hud-actions mission-hud-actions">
            <HudHintButton onClick={handleHint} />
            <HudSettingsButton onClick={() => setSettingsOpen(true)} />
          </div>
        </header>

        <div className="exit-status-bar" role="status">
          {status}
        </div>
      </div>

      <ExitAnnouncementModal
        scene={exitScene}
        isOpen={announceOpen}
        onHeard={() => {
          setHeard(true)
          setStatus(USE_KEYPAD)
        }}
        onClose={() => setAnnounceOpen(false)}
      />
      <ExitKeypadModal
        scene={exitScene}
        isOpen={keypadOpen}
        disabled={finishing || doorOpen}
        onClose={() => setKeypadOpen(false)}
        onCorrect={() => void finishSuccess()}
      />
      {celebrate
        ? createPortal(
            <div className="escape-done">
              <div className="escape-done-card" role="dialog" aria-modal="true" aria-labelledby="escape-title">
                <p className="escape-done-kicker">CONGRATULATIONS!</p>
                <h2 id="escape-title">You escaped the airport!</h2>
                <p className="escape-done-ko">공항 탈출에 성공했어요!</p>
                <div className="escape-done-stamp">
                  <span>EXIT</span>
                  <b>{exitScene.correctDoor}</b>
                </div>
                <div className="escape-done-lines">
                  <p>Your host family is waiting for you.</p>
                  <small>홈스테이 가족이 기다리고 있어요.</small>
                </div>
                <p className="escape-done-welcome">Welcome to New Zealand!</p>
                <button type="button" className="escape-done-button" onClick={() => void goToResult()}>
                  Continue →
                </button>
              </div>
            </div>,
            getAppPortalRoot(),
          )
        : null}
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