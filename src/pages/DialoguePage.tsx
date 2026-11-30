import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import { ExploreSettingsModal } from '../components/ExploreSettingsModal'
import { HudHintButton, HudSettingsButton } from '../components/MissionHudIconButtons'
import { SurvivalKitModal } from '../components/SurvivalKitModal'
import { TalkHintModal } from '../components/TalkHintModal'
import { LOBBY_BIRD_DONE, lobbyScene } from '../data/lobbyKiwiPuzzle'
import { day1Mission } from '../data/missions/day1'
import { LIAM_DONE, wayfinding } from '../data/wayfindingMission'
import { resolveMission } from '../data/missions/resolveMission'
import { collectExitImageUrls } from '../lib/exitScene'
import { preloadImages, runPageTransition } from '../store/pageTransitionStore'
import { useGameStore, type SlotProgress } from '../store/gameStore'
import type { ChoiceQuality, DialogueChoice, Mission } from '../types/mission'
import { RETRY_AWKWARD, RETRY_WRONG_AGAIN, RETRY_WRONG_FIRST, THANK_LINE, WELCOME_LINE } from '../data/officerLines'
import { speak, useStopSpeechOnLeave, type SpeakResult } from '../lib/tts/ttsClient'
import '../components/CompositeExplore.css'
import './DialoguePage.css'

const CHOICE_POPUP_DELAY_MS = 800
const REPLY_HOLD_MS = 2400
const STAMP_HOLD_MS = 2000
/** 대사가 끝나기 전에 넘어가지 않도록 더 기다리는 최대 시간 */
const SPEECH_WAIT_MAX_MS = 6000

type FaceId = 'default' | 'confused' | 'great' | 'surprised'

function afterSpeech(spoken: Promise<SpeakResult> | null) {
  const limit = new Promise((resolve) => window.setTimeout(resolve, SPEECH_WAIT_MAX_MS))
  return Promise.race([spoken ?? Promise.resolve(), limit])
}

function computeTurnIndex(mission: Mission, slots: SlotProgress): number {
  for (let i = 0; i < mission.dialogue.turns.length; i++) {
    const good = mission.dialogue.turns[i].choices.find((c) => c.quality === 'good')
    if (good && !slots[good.slot]) return i
  }
  return mission.dialogue.turns.length
}

function lookupChoice(turnChoices: DialogueChoice[] | undefined, choiceId: string): DialogueChoice | null {
  if (!turnChoices) return null
  return turnChoices.find((c) => c.id === choiceId) ?? null
}

export function DialoguePage() {
  const storedMission = useGameStore((state) => state.mission)
  const slots = useGameStore((state) => state.slots)
  const fillSlot = useGameStore((state) => state.fillSlot)
  const recordMistake = useGameStore((state) => state.recordMistake)
  const goToStep = useGameStore((state) => state.goToStep)
  const navigate = useNavigate()
  const mission = !storedMission || storedMission.id === day1Mission.id ? day1Mission : storedMission
  const dialogue = mission.dialogue

  const initialTurn = computeTurnIndex(mission, slots)
  const [turnIndex, setTurnIndex] = useState(initialTurn)
  const [line, setLine] = useState(() =>
    initialTurn >= dialogue.turns.length
      ? WELCOME_LINE
      : (dialogue.turns[initialTurn]?.npcText ?? ''),
  )
  const [face, setFace] = useState<FaceId>('default')
  const [showStamp, setShowStamp] = useState(initialTurn >= dialogue.turns.length)
  const [kitOpen, setKitOpen] = useState(false)
  const [hintOpen, setHintOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [choicesOpen, setChoicesOpen] = useState(false)
  const [shuffledChoices, setShuffledChoices] = useState<DialogueChoice[]>([])
  const [disabledChoiceIds, setDisabledChoiceIds] = useState<Set<string>>(() => new Set())

  const busyRef = useRef(false)
  const advancedRef = useRef(false)
  const timersRef = useRef<number[]>([])
  const stampSpeechRef = useRef<Promise<SpeakResult> | null>(null)

  useStopSpeechOnLeave()

  /** James의 대사를 화면에 표시하고 읽어 줍니다. */
  const say = useCallback((text: string) => {
    setLine(text)
    return speak('james', text)
  }, [])

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }, [])

  const clearLaterTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => {
    void preloadImages(['/images/airport-bg.jpg'])
    return () => {
      clearLaterTimers()
    }
  }, [clearLaterTimers])

  useEffect(() => {
    if (showStamp) return
    const turn = dialogue.turns[turnIndex]
    if (!turn) {
      setShuffledChoices([])
      setChoicesOpen(false)
      return
    }

    busyRef.current = false
    setDisabledChoiceIds(new Set())
    setFace('default')
    void say(turn.npcText)
    setShuffledChoices([...turn.choices].sort(() => Math.random() - 0.5))
    setChoicesOpen(false)

    const popupTimer = window.setTimeout(() => setChoicesOpen(true), CHOICE_POPUP_DELAY_MS)
    return () => {
      window.clearTimeout(popupTimer)
    }
  }, [turnIndex, showStamp, dialogue.turns, say])

  const finishDialogue = useCallback(() => {
    if (advancedRef.current) return
    advancedRef.current = true
    const resolved = resolveMission(mission)
    const exitScene = resolved.exit.scene

    void (async () => {
      // 입국심사 대화 다음은 공항 로비 알파벳 퍼즐입니다.
      const lobbyDone = useGameStore.getState().unlockedLockIds.includes(LOBBY_BIRD_DONE)
      if (mission.id === day1Mission.id && useGameStore.getState().unlockedLockIds.includes(LIAM_DONE)) {
        await preloadImages(Object.values(wayfinding.backgrounds))
        await runPageTransition(() => {
          navigate('/way')
        })
        return
      }
      if (mission.id === day1Mission.id && lobbyDone) {
        await runPageTransition(() => {
          navigate('/liam')
        })
        return
      }
      if (mission.id === day1Mission.id) {
        await preloadImages([lobbyScene.background])
        await runPageTransition(() => {
          navigate('/lobby')
        })
        return
      }
      if (exitScene) {
        await preloadImages(collectExitImageUrls(exitScene.backgroundImage, exitScene.objects))
        await runPageTransition(() => {
          goToStep('exit')
          navigate('/exit')
        })
        return
      }
      await runPageTransition(() => {
        goToStep('result')
        navigate('/result')
      })
    })()
  }, [goToStep, mission, navigate])

  useEffect(() => {
    if (!showStamp) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      void afterSpeech(stampSpeechRef.current).then(() => {
        if (!cancelled) finishDialogue()
      })
    }, STAMP_HOLD_MS)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [showStamp, finishDialogue])

  function rejectChoice(choice: DialogueChoice, quality: ChoiceQuality) {
    const alreadyMissedOnTurn = disabledChoiceIds.size > 0
    let notice: string
    let nextFace: FaceId = 'confused'
    if (quality === 'awkward') {
      notice = RETRY_AWKWARD
    } else if (alreadyMissedOnTurn) {
      notice = RETRY_WRONG_AGAIN
    } else {
      notice = RETRY_WRONG_FIRST
      nextFace = 'surprised'
    }
    const question = dialogue.turns[turnIndex]?.npcText ?? ''
    void say(`${notice} ${question}`)
    setFace(nextFace)
    setDisabledChoiceIds((current) => {
      const next = new Set(current)
      next.add(choice.id)
      return next
    })
    if (quality === 'awkward') {
      recordMistake({ text: choice.text, naturalVersion: choice.naturalVersion })
    }
    busyRef.current = false
  }

  function selectChoice(choiceId: string) {
    if (showStamp || busyRef.current) return
    const turn = dialogue.turns[turnIndex]
    const choice = lookupChoice(turn?.choices, choiceId)
    if (!turn || !choice) return
    if (disabledChoiceIds.has(choice.id)) return

    if (import.meta.env.DEV) {
      console.log('[DialoguePage] choice', { id: choice.id, quality: choice.quality })
    }

    busyRef.current = true

    if (choice.quality !== 'good') {
      rejectChoice(choice, choice.quality)
      return
    }

    setFace('great')
    setChoicesOpen(false)
    fillSlot(choice.slot)

    const spoken = say(turn.reply ?? THANK_LINE)

    if (!dialogue.turns[turnIndex + 1]) {
      later(() => {
        void afterSpeech(spoken).then(() => {
          stampSpeechRef.current = say(WELCOME_LINE)
          setShowStamp(true)
        })
      }, REPLY_HOLD_MS)
      return
    }

    later(() => {
      void afterSpeech(spoken).then(() => setTurnIndex(turnIndex + 1))
    }, REPLY_HOLD_MS)
  }

  const checkLabels = useMemo(
    () => dialogue.slots.map((slot) => `${slots[slot.id] ? '☑' : '☐'} ${slot.label}`),
    [dialogue.slots, slots],
  )

  const arrivalCardHint = useMemo(() => {
    const hotspot = mission.scene.hotspots.find((item) => item.id === 'arrival-card')
    if (hotspot && hotspot.type === 'read') return hotspot.text
    return ''
  }, [mission.scene.hotspots])

  const currentTurn = dialogue.turns[turnIndex]
  const listenTarget = dialogue.turns[Math.min(turnIndex, dialogue.turns.length - 1)]
  const currentHint = useMemo(() => {
    if (!currentTurn) return 'Listen to the officer’s question and choose a short, clear answer.'
    if (
      arrivalCardHint &&
      (currentTurn.id === 'ask-duration' || currentTurn.id === 'ask-lodging')
    ) {
      return arrivalCardHint
    }
    return currentTurn.hint ?? 'Listen to the officer’s question and choose a short, clear answer.'
  }, [arrivalCardHint, currentTurn])

  return (
    <main className="dialogue-page talk-stage">
      <img className="talk-bg" src="/images/airport-bg.jpg" alt="" />
      {(['default', 'confused', 'great', 'surprised'] as const).map((id) => (
        <img
          key={id}
          className={`talk-face talk-face--${id}${face === id ? ' is-on' : ''}`}
          src={`/images/james-${id === 'default' ? 'default' : id}.png`}
          alt={id === 'default' ? dialogue.npcName : ''}
          draggable={false}
        />
      ))}

      <header className="explore-gallery-hud composite-hud talk-hud">
        <div className="talk-hud-spacer" aria-hidden="true" />
        <div className="explore-gallery-hud-actions mission-hud-actions">
          <HudHintButton onClick={() => setHintOpen(true)} />
          <HudSettingsButton onClick={() => setSettingsOpen(true)} />
        </div>
      </header>

      {choicesOpen && currentTurn && !showStamp ? (
        <div className="talk-choices" role="group" aria-label="Your answers">
          {shuffledChoices.map((choice) => {
            const rejected = disabledChoiceIds.has(choice.id)
            return (
              <button
                key={choice.id}
                type="button"
                className={`talk-btn talk-choice-btn${rejected ? ' is-rejected' : ''}`}
                onClick={() => selectChoice(choice.id)}
                disabled={rejected}
              >
                {rejected ? <span className="talk-choice-x" aria-hidden="true">✗</span> : null}
                <span>{choice.text}</span>
              </button>
            )
          })}
        </div>
      ) : null}

      <div className="talk-box">
        <div className="talk-name">{dialogue.npcName}</div>
        <div className="talk-line" aria-live="polite">
          {line}
        </div>
      </div>

      <div className="talk-bar">
        <span className="talk-checks">{checkLabels.join('   ')}</span>
        <button
          type="button"
          className="talk-listen talk-btn"
          onClick={() => listenTarget && void speak('james', listenTarget.npcText)}
        >
          ▶ Listen again
        </button>
      </div>

      {showStamp ? (
        <div className="talk-stamp" role="status">
          APPROVED
        </div>
      ) : null}

      <TalkHintModal isOpen={hintOpen} onClose={() => setHintOpen(false)} hint={currentHint} />
      <ExploreSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onOpenSurvivalKit={() => {
          setSettingsOpen(false)
          setKitOpen(true)
        }}
      />
      <SurvivalKitModal isOpen={kitOpen} onClose={() => setKitOpen(false)} />
    </main>
  )
}