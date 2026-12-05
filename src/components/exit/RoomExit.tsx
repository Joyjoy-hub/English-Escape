import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

import { ExploreSettingsModal } from '../ExploreSettingsModal'
import { HudHintButton, HudSettingsButton } from '../MissionHudIconButtons'
import { SurvivalKitModal } from '../SurvivalKitModal'
import { playSfx } from '../../lib/sfx'
import { speak, useStopSpeechOnLeave, type TtsCharacter } from '../../lib/tts/ttsClient'
import { preloadImages, runPageTransition } from '../../store/pageTransitionStore'
import { useGameStore } from '../../store/gameStore'
import type { ExitRoom, Mission } from '../../types/mission'
import { EscapeCelebration } from './EscapeCelebration'
import '../CompositeExplore.css'
import '../../pages/ExitPage.css'

const ARRIVE_MS = 1100
/** 문이 열리는 시간 */
const DOOR_OPEN_MS = 1000

const LISTEN_FIRST = 'Listen first. Tap the Listen button!'

type RoomExitProps = {
  mission: Mission
}

/** 안내를 듣고 집 안에서 알맞은 곳을 눌러 방에 도착하는 출구 */
export function RoomExit({ mission }: RoomExitProps) {
  const scene = mission.exit.scene
  const step = useGameStore((state) => state.step)
  const goToStep = useGameStore((state) => state.goToStep)
  const useHint = useGameStore((state) => state.useHint)
  const navigate = useNavigate()
  useStopSpeechOnLeave()

  const rooms: ExitRoom[] = useMemo(() => scene?.rooms ?? [], [scene?.rooms])
  const lastTurn = mission.dialogue.turns[mission.dialogue.turns.length - 1]
  const speaker = mission.dialogue.speakers?.find((item) => item.id === lastTurn?.speaker) ?? mission.dialogue.speakers?.[0]
  const voice = (speaker?.voice ?? 'sarah') as TtsCharacter

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [kitOpen, setKitOpen] = useState(false)
  const [heard, setHeard] = useState(false)
  const [arrived, setArrived] = useState(false)
  const [landing, setLanding] = useState(false)
  const [opening, setOpening] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const [hintListen, setHintListen] = useState(false)
  const [hintStairs, setHintStairs] = useState(false)
  const [status, setStatus] = useState(scene?.copy.idle ?? '')

  useEffect(() => {
    if (!scene) return
    void preloadImages([
      scene.backgroundImage,
      ...(scene.arrivalBackground ? [scene.arrivalBackground] : []),
      ...(scene.landing ? [scene.landing.image] : []),
    ])
    setStatus(scene.copy.idle)
  }, [scene])

  useEffect(() => {
    if (step === 'result') navigate('/result', { replace: true })
  }, [navigate, step])

  useEffect(() => {
    if (!hintListen && !hintStairs) return
    const timer = window.setTimeout(() => {
      setHintListen(false)
      setHintStairs(false)
    }, 1800)
    return () => window.clearTimeout(timer)
  }, [hintListen, hintStairs])

  if (!scene) return null
  const exitScene = scene

  function listen() {
    if (arrived) return
    setHeard(true)
    setStatus(exitScene.copy.idle)
    void speak(voice, exitScene.announcement.text).then((result) => {
      // 소리를 낼 수 없으면 글로 보여 줍니다.
      if (result === 'failed' || result === 'muted') setStatus(`${speaker?.name ?? 'Sarah'}: "${exitScene.announcement.text}"`)
    })
  }

  function handleHint() {
    if (arrived || opening) return
    useHint()
    if (landing) {
      setHintStairs(true)
      setStatus(exitScene.landing?.idle ?? '')
    } else if (heard) {
      setHintStairs(true)
      setStatus(exitScene.copy.hintStatus)
    } else {
      setHintListen(true)
      setStatus(LISTEN_FIRST)
    }
  }

  function handleRoom(room: ExitRoom) {
    if (arrived) return
    if (!heard) {
      setStatus(LISTEN_FIRST)
      setHintListen(true)
      return
    }
    if (!room.correct) {
      setStatus(room.message)
      return
    }
    // 계단을 올라 방 앞 화면으로 넘어갑니다. 방 앞 화면이 없으면 바로 도착합니다.
    if (exitScene.landing) {
      const landingScene = exitScene.landing
      void runPageTransition(
        () => {
          setLanding(true)
          setStatus(landingScene.idle)
        },
        () => preloadImages([landingScene.image, ...(exitScene.arrivalBackground ? [exitScene.arrivalBackground] : [])]),
      )
      return
    }
    arriveAtRoom()
  }

  function arriveAtRoom() {
    setArrived(true)
    setStatus(exitScene.copy.success)
    window.setTimeout(() => {
      setCelebrate(true)
      playSfx('escapeSuccess')
    }, ARRIVE_MS)
  }

  /** 방 앞의 문을 눌러 열고, 방 안으로 들어갑니다. */
  function openDoor() {
    if (opening || arrived) return
    setOpening(true)
    setHintStairs(false)
    setStatus(exitScene.landing?.opening ?? '')
    window.setTimeout(arriveAtRoom, DOOR_OPEN_MS)
  }

  async function goToResult() {
    await runPageTransition(() => {
      goToStep('result')
      navigate('/result', { replace: true })
    })
  }

  const celebration = exitScene.celebration
  const landingScene = exitScene.landing
  const background = arrived && exitScene.arrivalBackground ? exitScene.arrivalBackground : exitScene.backgroundImage
  const door = landingScene?.door

  return (
    <div className="explore-screen explore-screen--gallery explore-screen--composite exit-screen">
      <div className="explore-stage-16x9 exit-stage">
        {landing && landingScene && exitScene.arrivalBackground ? (
          <>
            <img className="exit-bg exit-bg--layer" src={exitScene.arrivalBackground} alt="Your room" />
            {!arrived ? (
              <img
                className={`exit-bg exit-bg--layer exit-bg--landing${opening ? ' is-opening' : ''}`}
                style={door ? { transformOrigin: `${door.left + door.width / 2}% ${door.top + door.height / 2}%` } : undefined}
                src={landingScene.image}
                alt="Upstairs"
              />
            ) : null}
            {!arrived && !opening && door ? (
              <button
                type="button"
                className={['room-spot', hintStairs ? 'is-hint' : ''].filter(Boolean).join(' ')}
                style={{ left: `${door.left}%`, top: `${door.top}%`, width: `${door.width}%`, height: `${door.height}%` }}
                aria-label={landingScene.label ?? 'Door'}
                onClick={openDoor}
              />
            ) : null}
          </>
        ) : (
          <img className="exit-bg" src={background} alt={arrived ? 'Your room' : 'Homestay'} />
        )}

        {!arrived && !landing
          ? rooms.map((room) => (
              <button
                key={room.id}
                type="button"
                className={['room-spot', room.correct && hintStairs ? 'is-hint' : ''].filter(Boolean).join(' ')}
                style={{ left: `${room.left}%`, top: `${room.top}%`, width: `${room.width}%`, height: `${room.height}%` }}
                aria-label={room.label}
                onClick={() => handleRoom(room)}
              />
            ))
          : null}

        <header className="explore-gallery-hud composite-hud exit-hud">
          <div className="exit-hud-spacer" aria-hidden="true" />
          <div className="explore-gallery-hud-actions mission-hud-actions">
            <HudHintButton onClick={handleHint} />
            <HudSettingsButton onClick={() => setSettingsOpen(true)} />
          </div>
        </header>

        {!arrived && !landing ? (
          <button type="button" className={`room-listen${hintListen ? ' is-hint' : ''}`} onClick={listen}>
            ▶ Listen to {speaker?.name ?? 'Sarah'}
          </button>
        ) : null}

        <div className="exit-status-bar" role="status">
          {status}
        </div>
      </div>

      {celebrate && celebration ? (
        <EscapeCelebration
          kicker={celebration.kicker}
          title={celebration.title}
          stampLabel={celebration.stampLabel}
          stampValue={celebration.stampValue}
          line={celebration.line}
          welcome={celebration.welcome}
          onContinue={() => void goToResult()}
        />
      ) : null}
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
