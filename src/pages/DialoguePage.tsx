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
import type { ChoiceQuality, DialogueChoice, DialogueFace, DialogueSpeaker, Mission } from '../types/mission'
import { RETRY_AWKWARD, RETRY_WRONG_AGAIN, RETRY_WRONG_FIRST, THANK_LINE, WELCOME_LINE } from '../data/officerLines'
import { speak, useStopSpeechOnLeave, type SpeakResult, type TtsCharacter } from '../lib/tts/ttsClient'
import '../components/CompositeExplore.css'
import './DialoguePage.css'

const CHOICE_POPUP_DELAY_MS = 800
const REPLY_HOLD_MS = 2400
const STAMP_HOLD_MS = 2000
/** 대사가 끝나기 전에 넘어가지 않도록 더 기다리는 최대 시간 */
const SPEECH_WAIT_MAX_MS = 6000

type FaceId = DialogueFace

const FACE_IDS: FaceId[] = ['default', 'confused', 'great', 'surprised']

/** 대화 상대가 따로 정해지지 않은 미션(공항)은 Officer James가 말합니다. */
function defaultSpeaker(name: string): DialogueSpeaker {
  return {
    id: 'james',
    name,
    voice: 'james',
    images: {
      default: '/images/james-default.png',
      confused: '/images/james-confused.png',
      great: '/images/james-great.png',
      surprised: '/images/james-surprised.png',
    },
    layout: 'bust',
  }
}

const DEFAULT_BACKGROUND = '/images/airport-bg.jpg'

/** door-bell.mp3 길이(약 1.9초)에서 화면이 어두워지는 시간(0.4초)을 뺀 값 */
const DOORBELL_HOLD_MS = 1500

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
  const mission = resolveMission(storedMission)
  const dialogue = mission.dialogue
  const speakers = useMemo(
    () => (dialogue.speakers && dialogue.speakers.length > 0 ? dialogue.speakers : [defaultSpeaker(dialogue.npcName)]),
    [dialogue.speakers, dialogue.npcName],
  )
  const finishLineText = dialogue.finishLine ?? WELCOME_LINE
  const stampLabel = dialogue.stampText ?? 'APPROVED'
  const speakerFor = useCallback(
    (turnId: string | undefined) => speakers.find((item) => item.id === turnId) ?? speakers[0],
    [speakers],
  )

  const initialTurn = computeTurnIndex(mission, slots)
  const [turnIndex, setTurnIndex] = useState(initialTurn)
  const [line, setLine] = useState(() =>
    initialTurn >= dialogue.turns.length
      ? finishLineText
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

  const shownTurn = dialogue.turns[Math.min(turnIndex, dialogue.turns.length - 1)]
  const speaker = speakerFor(shownTurn?.speaker)
  const speakerRef = useRef(speaker)
  speakerRef.current = speaker
  const background = shownTurn?.background ?? dialogue.background ?? DEFAULT_BACKGROUND

  useStopSpeechOnLeave()

  /** 지금 말하는 상대(James, Emma, Sarah…)의 대사를 화면에 표시하고 읽어 줍니다. */
  const say = useCallback((text: string) => {
    setLine(text)
    return speak(speakerRef.current.voice as TtsCharacter, text)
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
    void preloadImages([
      DEFAULT_BACKGROUND,
      ...(dialogue.background ? [dialogue.background] : []),
      ...dialogue.turns.flatMap((turn) => (turn.background ? [turn.background] : [])),
      ...speakers.flatMap((item) => Object.values(item.images)),
    ])
    return () => {
      clearLaterTimers()
    }
  }, [clearLaterTimers, dialogue.background, dialogue.turns, speakers])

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
          stampSpeechRef.current = say(finishLineText)
          setShowStamp(true)
        })
      }, REPLY_HOLD_MS)
      return
    }

    // 장소나 말하는 사람이 바뀌면 화면을 어둡게 넘겨 자연스럽게 이어 줍니다.
    const nextTurn = dialogue.turns[turnIndex + 1]
    const sceneChanges =
      (nextTurn.speaker ?? speakers[0].id) !== (turn.speaker ?? speakers[0].id) ||
      (nextTurn.background ?? dialogue.background ?? DEFAULT_BACKGROUND) !== background

    later(() => {
      void afterSpeech(spoken).then(() => {
        if (!sceneChanges) {
          setTurnIndex(turnIndex + 1)
          return
        }
        const nextSpeaker = speakerFor(nextTurn.speaker)
        void runPageTransition(
          () => setTurnIndex(turnIndex + 1),
          () =>
            preloadImages([
              ...(nextTurn.background ? [nextTurn.background] : []),
              ...Object.values(nextSpeaker.images),
            ]),
          // 새 인물이 등장하면 초인종, 같은 인물이 장소만 옮기면 발소리
          // 초인종이 울리는 동안 화면을 까맣게 두었다가, 소리가 끝날 때 Sarah가 나타나게 합니다.
          nextSpeaker.voice !== speakerFor(turn.speaker).voice
            ? { sfx: 'doorBell', holdMs: DOORBELL_HOLD_MS }
            : { sfx: 'footsteps' },
        )
      })
    }, REPLY_HOLD_MS)
  }

  const checkLabels = useMemo(
    () => dialogue.slots.filter((slot) => !slot.hidden).map((slot) => `${slots[slot.id] ? '☑' : '☐'} ${slot.label}`),
    [dialogue.slots, slots],
  )

  const arrivalCardHint = useMemo(() => {
    const hotspot = mission.scene.hotspots.find((item) => item.id === 'arrival-card')
    if (hotspot && hotspot.type === 'read') return hotspot.text
    return ''
  }, [mission.scene.hotspots])

  const currentTurn = dialogue.turns[turnIndex]
  const listenTarget = dialogue.turns[Math.min(turnIndex, dialogue.turns.length - 1)]
  const fallbackHint =
    mission.id === day1Mission.id
      ? 'Listen to the officer’s question and choose a short, clear answer.'
      : 'Listen to the question and choose a short, clear answer.'
  const currentHint = useMemo(() => {
    if (!currentTurn) return fallbackHint
    if (
      arrivalCardHint &&
      (currentTurn.id === 'ask-duration' || currentTurn.id === 'ask-lodging')
    ) {
      return arrivalCardHint
    }
    return currentTurn.hint ?? fallbackHint
  }, [arrivalCardHint, currentTurn, fallbackHint])

  return (
    <main className="dialogue-page talk-stage">
      <img className="talk-bg" src={background} alt="" />
      {FACE_IDS.filter((id) => speaker.images[id]).map((id) => {
        const shown = speaker.images[face] ? face : 'default'
        return (
          <img
            key={`${speaker.id}-${id}`}
            className={`talk-face talk-face--${id}${speaker.layout === 'full' ? ' talk-face--full' : ''}${shown === id ? ' is-on' : ''}`}
            src={speaker.images[id]}
            alt={id === 'default' ? speaker.name : ''}
            draggable={false}
          />
        )
      })}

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
        <div className="talk-name">{speaker.name}</div>
        <div className="talk-line" aria-live="polite">
          {line}
        </div>
      </div>

      <div className="talk-bar">
        <span className="talk-checks">{checkLabels.join('   ')}</span>
        <button
          type="button"
          className="talk-listen talk-btn"
          onClick={() =>
            listenTarget && void speak(speakerFor(listenTarget.speaker).voice as TtsCharacter, listenTarget.npcText)
          }
        >
          ▶ Listen again
        </button>
      </div>

      {showStamp ? (
        <div className="talk-stamp" role="status">
          {stampLabel}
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