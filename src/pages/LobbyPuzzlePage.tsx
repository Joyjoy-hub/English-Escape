import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import { LetterNote } from '../components/lobby/LetterNote'
import { LobbySettings } from '../components/lobby/LobbySettings'
import { PuzzlePanel } from '../components/lobby/PuzzlePanel'
import { stepPath } from '../components/StepGuard'
import { day1Mission } from '../data/missions/day1'
import {
  LOBBY_BIRD_DONE,
  LOBBY_WORD_DONE,
  letterNote,
  lobbyScene,
  puzzlePanel,
} from '../data/lobbyKiwiPuzzle'
import { useGameStore } from '../store/gameStore'
import { preloadImages, runPageTransition, usePageTransitionStore } from '../store/pageTransitionStore'
import './LobbyPuzzlePage.css'

const WRONG_RESET_MS = 1200
const FOUND_HOLD_MS = 1600

export function LobbyPuzzlePage() {
  const navigate = useNavigate()
  const mission = useGameStore((state) => state.mission)
  const step = useGameStore((state) => state.step)
  const slots = useGameStore((state) => state.slots)
  const doneIds = useGameStore((state) => state.unlockedLockIds)
  const completeLobbyStage = useGameStore((state) => state.completeLobbyStage)
  const useHint = useGameStore((state) => state.useHint)
  const guardSuspended = usePageTransitionStore((state) => state.guardSuspended)

  const [puzzleOpen, setPuzzleOpen] = useState(false)
  const [picked, setPicked] = useState<number[]>([])
  const [isWrong, setIsWrong] = useState(false)
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState('')
  const [settingsOpen, setSettingsOpen] = useState(false)

  const stage = doneIds.includes(LOBBY_BIRD_DONE)
    ? 'found'
    : doneIds.includes(LOBBY_WORD_DONE)
      ? 'select'
      : 'search'

  const talkDone = day1Mission.dialogue.slots.every((slot) => slots[slot.id])
  const allowed = mission?.id === day1Mission.id && step === 'dialogue' && talkDone

  // 대화를 마치지 않은 상태에서 주소로 들어오면 현재 단계로 돌려보냅니다.
  useEffect(() => {
    if (guardSuspended || allowed) return
    navigate(step === 'dialogue' ? '/dialogue' : stepPath[step], { replace: true })
  }, [allowed, guardSuspended, navigate, step])

  useEffect(() => {
    void preloadImages([lobbyScene.background])
  }, [])

  useEffect(() => {
    if (!isWrong) return
    const timer = window.setTimeout(() => {
      setPicked([])
      setIsWrong(false)
    }, WRONG_RESET_MS)
    return () => window.clearTimeout(timer)
  }, [isWrong])

  // 키위새를 찾으면 잠시 후 Liam과의 대화로 넘어갑니다.
  useEffect(() => {
    if (stage !== 'found' || !allowed || guardSuspended) return
    const timer = window.setTimeout(() => {
      void runPageTransition(() => {
        navigate('/liam')
      })
    }, FOUND_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [stage, allowed, guardSuspended, navigate])

  const flatLetters = letterNote.rows.flat()
  const letters = picked.map((index) => flatLetters[index])

  function resetPuzzle() {
    setPicked([])
    setIsWrong(false)
    setMessage('')
  }

  function pick(index: number) {
    if (isWrong || picked.length >= puzzlePanel.answer.length || picked.includes(index)) return
    setMessage('')
    setPicked([...picked, index])
  }

  function submit() {
    if (letters.join('') !== puzzlePanel.answer) {
      setIsWrong(true)
      setMessage(puzzlePanel.wrong)
      return
    }
    completeLobbyStage(LOBBY_WORD_DONE)
    resetPuzzle()
    setNotice('')
    setPuzzleOpen(false)
  }

  function chooseBird(id: string, name: string) {
    if (stage !== 'select') return
    if (id !== lobbyScene.correctBird) {
      setNotice(lobbyScene.status.wrongBird(name))
      return
    }
    setNotice('')
    completeLobbyStage(LOBBY_BIRD_DONE)
  }

  function showHint() {
    useHint()
    if (puzzleOpen) setMessage(puzzlePanel.hint)
    else setNotice(lobbyScene.hints[stage])
  }

  return (
    <main className="lobby-page">
      <div className="lobby-stage">
        <img className="lobby-bg" src={lobbyScene.background} alt="Airport lobby with a bird display case" />

        {stage === 'search' && !puzzleOpen ? (
          <button
            type="button"
            className="lobby-spot is-glowing"
            style={{
              left: `${lobbyScene.note.left}%`,
              top: `${lobbyScene.note.top}%`,
              width: `${lobbyScene.note.width}%`,
              height: `${lobbyScene.note.height}%`,
            }}
            aria-label={lobbyScene.note.label}
            onClick={() => {
              setNotice('')
              setPuzzleOpen(true)
            }}
          />
        ) : null}

        {stage === 'search'
          ? null
          : lobbyScene.birds.map((bird) => (
              <button
                key={bird.id}
                type="button"
                className={`lobby-spot${
                  stage === 'select' ? ' is-selectable' : bird.id === lobbyScene.correctBird ? ' is-found' : ''
                }`}
                style={{
                  left: `${bird.left}%`,
                  top: `${bird.top}%`,
                  width: `${bird.width}%`,
                  height: `${bird.height}%`,
                }}
                aria-label={bird.label}
                disabled={stage !== 'select'}
                onClick={() => chooseBird(bird.id, bird.label)}
              />
            ))}

        {puzzleOpen && stage === 'search' ? (
          <>
            <div className="lobby-dim" />
            <LetterNote rows={letterNote.rows} usedIndexes={picked} disabled={isWrong} onPick={pick} />
            <PuzzlePanel
              letters={letters}
              message={message}
              isWrong={isWrong}
              onClear={resetPuzzle}
              onSubmit={submit}
              onClose={() => {
                resetPuzzle()
                setPuzzleOpen(false)
              }}
            />
          </>
        ) : null}

        <div className="lobby-badge">{lobbyScene.badge}</div>
        <div className="lobby-hud">
          <button type="button" className="lobby-chip" onClick={showHint}>
            Hint
          </button>
          <button type="button" className="lobby-chip" onClick={() => setSettingsOpen((open) => !open)}>
            Settings
          </button>
        </div>
        {settingsOpen ? <LobbySettings onClose={() => setSettingsOpen(false)} /> : null}

        {puzzleOpen && stage === 'search' ? null : (
          <div className="lobby-status">
            <span role="status">{notice || lobbyScene.status[stage]}</span>
          </div>
        )}
      </div>
    </main>
  )
}
