import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'

import { ClueBagBar } from './ClueBagBar'
import { ExploreSettingsModal } from './ExploreSettingsModal'
import { HudHintButton, HudSettingsButton } from './MissionHudIconButtons'
import { ListenModal } from './ListenModal'
import { DrawerUnlockModal } from './DrawerUnlockModal'
import { LockModal } from './LockModal'
import { ReadModal } from './ReadModal'
import { SurvivalKitModal } from './SurvivalKitModal'
import { runPageTransition } from '../store/pageTransitionStore'
import { useGameStore } from '../store/gameStore'
import type { Hotspot, Mission, SceneCompositeObject } from '../types/mission'
import './CompositeExplore.css'

type CompositeExploreProps = {
  mission: Mission
}

const CLUE_SLOTS = [
  { id: 'desk', label: 'Information Board' },
  { id: 'months', label: 'Arrival Card' },
  { id: 'group', label: 'Airport Announcement' },
] as const

export function CompositeExplore({ mission }: CompositeExploreProps) {
  const clues = useGameStore((state) => state.clues)
  const unlockedLockIds = useGameStore((state) => state.unlockedLockIds)
  const collectClue = useGameStore((state) => state.collectClue)
  const unlockLock = useGameStore((state) => state.unlockLock)
  const useHint = useGameStore((state) => state.useHint)
  const goToStep = useGameStore((state) => state.goToStep)
  const navigate = useNavigate()

  const composite = mission.scene.composite
  const hotspots = mission.scene.hotspots
  const objects = composite?.objects ?? []

  const [settingsOpen, setSettingsOpen] = useState(false)
  const [kitOpen, setKitOpen] = useState(false)
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null)
  const [hintObjectId, setHintObjectId] = useState<string | null>(null)
  const [statusNote, setStatusNote] = useState<string | null>(null)

  const drawerOpen = unlockedLockIds.includes(mission.exit.requiredLockId)

  const clueCount = useMemo(
    () => CLUE_SLOTS.filter((slot) => clues.some((clue) => clue.id === slot.id)).length,
    [clues],
  )

  const statusMessage = useMemo(() => {
    if (statusNote) return statusNote
    if (drawerOpen) return 'The drawer is open.'
    if (clueCount === CLUE_SLOTS.length) return 'You found all three clues. Open the drawer.'
    return 'Collect clues and open the drawer.'
  }, [clueCount, drawerOpen, statusNote])

  const completedObjectIds = useMemo(() => {
    const ids: string[] = []
    for (const obj of objects) {
      if (obj.kind !== 'interactive' || !obj.hotspotId) continue
      const hotspot = hotspots.find((item) => item.id === obj.hotspotId)
      if (!hotspot) continue
      if (hotspot.type === 'lock') {
        if (unlockedLockIds.includes(hotspot.id)) ids.push(obj.id)
      } else if (clues.some((clue) => clue.id === hotspot.clueId)) {
        ids.push(obj.id)
      }
    }
    return ids
  }, [clues, hotspots, objects, unlockedLockIds])

  useEffect(() => {
    if (!hintObjectId) return
    const timer = window.setTimeout(() => setHintObjectId(null), 1800)
    return () => window.clearTimeout(timer)
  }, [hintObjectId])

  useEffect(() => {
    if (!statusNote) return
    const timer = window.setTimeout(() => setStatusNote(null), 2800)
    return () => window.clearTimeout(timer)
  }, [statusNote])

  if (!composite) return null

  function goBackToLearn() {
    goToStep('learn')
    if (useGameStore.getState().step === 'learn') {
      navigate('/learn')
    }
  }

  async function goToDialogue() {
    await runPageTransition(() => {
      goToStep('dialogue')
      navigate('/dialogue')
    })
  }

  function showSearchHint() {
    useHint()
    const target = findHintObject(objects, hotspots, clues)
    setHintObjectId(target)
    setStatusNote('Look for the glowing object.')
  }

  function handleObjectClick(obj: SceneCompositeObject) {
    if (obj.kind !== 'interactive' || !obj.hotspotId) return
    const hotspot = hotspots.find((item) => item.id === obj.hotspotId) ?? null
    if (!hotspot) return
    setActiveHotspot(hotspot)
  }

  return (
    <div className="explore-screen explore-screen--gallery explore-screen--composite">
      <div className="explore-stage-16x9 composite-stage">
        <img className="composite-bg" src={composite.backgroundImage} alt="공항 입국심사 구역" />
        {objects.map((obj) =>
          obj.kind === 'decor' ? (
            <img
              key={obj.id}
              className="composite-obj composite-obj--decor"
              style={objectStyle(obj)}
              src={obj.image}
              alt=""
            />
          ) : (
            <button
              key={obj.id}
              type="button"
              className={[
                'composite-obj',
                'composite-obj--interactive',
                completedObjectIds.includes(obj.id) ? 'is-done' : '',
                hintObjectId === obj.id ? 'is-hint' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={objectStyle(obj)}
              aria-label={obj.label}
              onClick={() => handleObjectClick(obj)}
            >
              <img src={obj.image} alt="" />
            </button>
          ),
        )}

        <header className="explore-gallery-hud composite-hud">
          <button
            type="button"
            className="explore-back explore-back--ghost composite-hud-chip composite-hud-icon-btn"
            aria-label="이전 화면으로"
            onClick={goBackToLearn}
          >
            ←
          </button>
          <div className="explore-gallery-hud-actions mission-hud-actions">
            <HudHintButton onClick={showSearchHint} />
            <HudSettingsButton onClick={() => setSettingsOpen(true)} />
          </div>
        </header>

        <ClueBagBar clues={clues} statusMessage={statusMessage} />
      </div>

      <SurvivalKitModal isOpen={kitOpen} onClose={() => setKitOpen(false)} />
      <ExploreSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onOpenSurvivalKit={() => {
          setSettingsOpen(false)
          setKitOpen(true)
        }}
      />
      <ReadModal
        hotspot={activeHotspot?.type === 'read' ? activeHotspot : null}
        onClose={() => setActiveHotspot(null)}
        onCollect={collectClue}
      />
      <ListenModal
        hotspot={activeHotspot?.type === 'listen' ? activeHotspot : null}
        onClose={() => setActiveHotspot(null)}
        onCollect={collectClue}
      />
      {activeHotspot?.type === 'lock' && activeHotspot.id === 'drawer' ? (
        <DrawerUnlockModal
          key={`drawer-modal-${activeHotspot.id}`}
          hotspot={activeHotspot}
          clues={clues}
          alreadyUnlocked={drawerOpen}
          onClose={() => setActiveHotspot(null)}
          onUnlock={unlockLock}
          onGoToDialogue={goToDialogue}
        />
      ) : (
        <LockModal
          hotspot={activeHotspot?.type === 'lock' ? activeHotspot : null}
          clues={clues}
          onClose={() => setActiveHotspot(null)}
          onUnlock={unlockLock}
        />
      )}
    </div>
  )
}

function objectStyle(obj: SceneCompositeObject): CSSProperties {
  return {
    left: `${obj.leftPercent}%`,
    top: `${obj.topPercent}%`,
    width: `${obj.widthPercent}%`,
  }
}

function findHintObject(
  objects: SceneCompositeObject[],
  hotspots: Hotspot[],
  clues: { id: string }[],
): string {
  for (const obj of objects) {
    if (obj.kind !== 'interactive' || !obj.hotspotId) continue
    const hotspot = hotspots.find((item) => item.id === obj.hotspotId)
    if (!hotspot) continue
    if (hotspot.type === 'read' || hotspot.type === 'listen') {
      if (!clues.some((clue) => clue.id === hotspot.clueId)) return obj.id
    }
  }
  return 'drawer'
}