import { useState } from 'react'

import { useGameStore } from '../store/gameStore'
import type { HotspotHints } from '../types/mission'

const stepTitles = ['Hint 1', 'Hint 2', 'Answer'] as const
const buttonLabels = ['Hint', 'Next hint', 'Show answer'] as const

type QuizHintsProps = {
  hints: HotspotHints
}

export function QuizHints({ hints }: QuizHintsProps) {
  const useHint = useGameStore((state) => state.useHint)
  const [shown, setShown] = useState(0)
  const done = shown >= hints.length

  function revealNext() {
    if (done) return
    useHint()
    setShown((count) => count + 1)
  }

  return (
    <div>
      <button type="button" className="hotspot-modal-hint" onClick={revealNext} disabled={done}>
        {done ? 'No more hints' : buttonLabels[shown]}
      </button>
      {shown > 0 ? (
        <ol className="hotspot-modal-hints">
          {hints.slice(0, shown).map((hint, index) => (
            <li key={stepTitles[index]}>
              <span>{stepTitles[index]}</span>
              {hint}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  )
}
