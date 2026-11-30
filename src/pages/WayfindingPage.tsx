import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import { LobbySettings } from '../components/lobby/LobbySettings'
import { stepPath } from '../components/StepGuard'
import { day1Mission } from '../data/missions/day1'
import { resolveMission } from '../data/missions/resolveMission'
import {
  LIAM_DONE,
  WAY_DESK_DONE,
  WAY_RIGHT_DONE,
  WAY_STRAIGHT_DONE,
  wayfinding,
  type Direction,
} from '../data/wayfindingMission'
import { collectExitImageUrls } from '../lib/exitScene'
import { useGameStore } from '../store/gameStore'
import { preloadImages, runPageTransition, usePageTransitionStore } from '../store/pageTransitionStore'
import './LobbyPuzzlePage.css'
import './WayfindingPage.css'

function percentBox(box: { left: number; top: number; width: number; height: number }) {
  return {
    left: `${box.left}%`,
    top: `${box.top}%`,
    width: `${box.width}%`,
    height: `${box.height}%`,
  }
}

export function WayfindingPage() {
  const navigate = useNavigate()
  const mission = useGameStore((state) => state.mission)
  const step = useGameStore((state) => state.step)
  const doneIds = useGameStore((state) => state.unlockedLockIds)
  const completeLobbyStage = useGameStore((state) => state.completeLobbyStage)
  const goToStep = useGameStore((state) => state.goToStep)
  const useHint = useGameStore((state) => state.useHint)
  const guardSuspended = usePageTransitionStore((state) => state.guardSuspended)

  const [notice, setNotice] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const allowed = mission?.id === day1Mission.id && step === 'dialogue' && doneIds.includes(LIAM_DONE)

  const stage = doneIds.includes(WAY_DESK_DONE)
    ? 'door'
    : doneIds.includes(WAY_RIGHT_DONE)
      ? 'places'
      : doneIds.includes(WAY_STRAIGHT_DONE)
        ? 'dutyfree'
        : 'corridor'

  const background =
    stage === 'corridor'
      ? wayfinding.backgrounds.corridor
      : stage === 'dutyfree'
        ? wayfinding.backgrounds.dutyfree
        : wayfinding.backgrounds.lobby

  // Liam의 안내를 듣기 전에 주소로 들어오면 현재 단계로 돌려보냅니다.
  useEffect(() => {
    if (guardSuspended || allowed) return
    navigate(step === 'dialogue' ? '/dialogue' : stepPath[step], { replace: true })
  }, [allowed, guardSuspended, navigate, step])

  useEffect(() => {
    void preloadImages(Object.values(wayfinding.backgrounds))
  }, [])

  async function goToExitDoors() {
    const scene = resolveMission(day1Mission).exit.scene
    if (scene) {
      await preloadImages(collectExitImageUrls(scene.backgroundImage, scene.objects))
    }
    await runPageTransition(() => {
      goToStep('exit')
      navigate('/exit')
    })
  }

  function chooseDirection(direction: Direction) {
    if (stage !== 'corridor' && stage !== 'dutyfree') return
    if (direction !== wayfinding.correct[stage]) {
      setNotice(wayfinding.wrongWay)
      return
    }
    setNotice('')
    completeLobbyStage(stage === 'corridor' ? WAY_STRAIGHT_DONE : WAY_RIGHT_DONE)
  }

  function choosePlace(id: string, name: string) {
    if (id !== wayfinding.correctPlace) {
      setNotice(wayfinding.wrongPlace(name))
      return
    }
    setNotice('')
    completeLobbyStage(WAY_DESK_DONE)
  }

  return (
    <main className="lobby-page">
      <div className="lobby-stage">
        <img key={background} className="lobby-bg way-bg" src={background} alt="Inside the airport" />

        {stage === 'corridor' || stage === 'dutyfree' ? (
          <div className="way-arrows">
            {wayfinding.arrows.map((arrow) => (
              <button
                key={`${stage}-${arrow.direction}`}
                type="button"
                className={`way-arrow way-arrow--${arrow.direction}`}
                onClick={() => chooseDirection(arrow.direction)}
              >
                <span aria-hidden="true">{arrow.icon}</span>
                {arrow.label}
              </button>
            ))}
          </div>
        ) : null}

        {stage === 'places'
          ? wayfinding.places.map((place) => (
              <button
                key={place.id}
                type="button"
                className="way-place"
                style={percentBox(place)}
                onClick={() => choosePlace(place.id, place.name)}
              >
                <span>
                  <b aria-hidden="true">{place.icon}</b> {place.name}
                </span>
              </button>
            ))
          : null}

        {stage === 'door' ? (
          <button
            type="button"
            className="way-door"
            style={percentBox(wayfinding.door)}
            aria-label={wayfinding.door.label}
            onClick={() => {
              setNotice('')
              void goToExitDoors()
            }}
          />
        ) : null}

        <div className="lobby-badge">{wayfinding.badge}</div>
        <div className="way-directions">
          <strong>{wayfinding.speaker}</strong>
          <span>{wayfinding.directions}</span>
        </div>
        <div className="lobby-hud">
          <button
            type="button"
            className="lobby-chip"
            onClick={() => {
              useHint()
              setNotice(wayfinding.hints[stage])
            }}
          >
            Hint
          </button>
          <button type="button" className="lobby-chip" onClick={() => setSettingsOpen((open) => !open)}>
            Settings
          </button>
        </div>
        {settingsOpen ? <LobbySettings onClose={() => setSettingsOpen(false)} /> : null}

        <div className="lobby-status">
          <span role="status">{notice || wayfinding.status[stage]}</span>
        </div>
      </div>
    </main>
  )
}
