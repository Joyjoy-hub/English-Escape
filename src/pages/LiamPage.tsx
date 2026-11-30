import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import LiamDialogue from '../components/liam-dialogue/LiamDialogue'
import { LobbySettings } from '../components/lobby/LobbySettings'
import { stepPath } from '../components/StepGuard'
import { day1Mission } from '../data/missions/day1'
import { LOBBY_BIRD_DONE } from '../data/lobbyKiwiPuzzle'
import { LIAM_DONE, wayfinding } from '../data/wayfindingMission'
import { useGameStore } from '../store/gameStore'
import { preloadImages, runPageTransition, usePageTransitionStore } from '../store/pageTransitionStore'
import './LobbyPuzzlePage.css'

export function LiamPage() {
  const navigate = useNavigate()
  const mission = useGameStore((state) => state.mission)
  const step = useGameStore((state) => state.step)
  const kiwiFound = useGameStore((state) => state.unlockedLockIds.includes(LOBBY_BIRD_DONE))
  const completeLobbyStage = useGameStore((state) => state.completeLobbyStage)
  const useHint = useGameStore((state) => state.useHint)
  const guardSuspended = usePageTransitionStore((state) => state.guardSuspended)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const allowed = mission?.id === day1Mission.id && step === 'dialogue' && kiwiFound

  // 키위새를 찾기 전에 주소로 들어오면 현재 단계로 돌려보냅니다.
  useEffect(() => {
    if (guardSuspended || allowed) return
    navigate(step === 'dialogue' ? '/dialogue' : stepPath[step], { replace: true })
  }, [allowed, guardSuspended, navigate, step])

  async function goToWayfinding() {
    completeLobbyStage(LIAM_DONE)
    await preloadImages(Object.values(wayfinding.backgrounds))
    await runPageTransition(() => {
      navigate('/way')
    })
  }

  return (
    <main className="lobby-page">
      <div className="lobby-stage">
        <LiamDialogue
          onHint={useHint}
          onSettings={() => setSettingsOpen((open) => !open)}
          onContinue={() => void goToWayfinding()}
        />
        {settingsOpen ? <LobbySettings onClose={() => setSettingsOpen(false)} /> : null}
      </div>
    </main>
  )
}
