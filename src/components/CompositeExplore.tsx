import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'

import { ClueBagBar } from './ClueBagBar'
import { ExploreSettingsModal } from './ExploreSettingsModal'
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
  { id: 'desk', label: '벽 안내판' },
  { id: 'months', label: '입국신고서' },
  { id: 'group', label: '안내방송' },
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
    if (drawerOpen) return '서랍이 열렸어요'
    if (clueCount === CLUE_SLOTS.length) return '단서를 모두 모았어요. 서랍을 여세요'
    return '단서를 모아 서랍을 여세요'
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
    setStatusNote('빛나는 곳을 살펴보세요')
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
          <div className="explore-gallery-hud-actions">
            <button
              type="button"
              className="explore-hint-button explore-hint-button--gallery composite-hud-chip composite-hud-icon-btn"
              aria-label="힌트"
              onClick={showSearchHint}
            >
              <svg className="composite-hud-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="5.75" />
                <path d="M15.25 15.25 20 20" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              className="explore-settings-button explore-settings-button--gallery composite-hud-chip composite-hud-icon-btn"
              aria-label="설정"
              onClick={() => setSettingsOpen(true)}
            >
              <svg className="composite-hud-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.07 7.07 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 1h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.58.22-1.13.52-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.02a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.14.24.43.34.69.22l2.39-.96c.5.42 1.05.72 1.63.94l.36 2.54c.05.28.27.48.49.48h3.8c.22 0 .44-.2.49-.48l.36-2.54c.58-.22 1.13-.52 1.63-.94l2.39.96c.26.12.55.02.69-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" />
              </svg>
            </button>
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