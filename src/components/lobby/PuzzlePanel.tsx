import { puzzlePanel as copy } from '../../data/lobbyKiwiPuzzle'
import './PuzzlePanel.css'

type PuzzlePanelProps = {
  letters: string[]
  message: string
  isWrong: boolean
  onClear: () => void
  onSubmit: () => void
  onClose: () => void
}

/** 오른쪽 문제 패널 */
export function PuzzlePanel({ letters, message, isWrong, onClear, onSubmit, onClose }: PuzzlePanelProps) {
  const length = copy.answer.length

  return (
    <section className="puzzle-panel" role="dialog" aria-label={copy.title}>
      <button type="button" className="puzzle-panel-close" onClick={onClose} aria-label="Close puzzle">
        ✕
      </button>
      <h2 className="puzzle-panel-title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <circle cx="14" cy="10" r="6.5" />
          <path d="M9.4 14.6 3.5 20.5" />
        </svg>
        {copy.title}
      </h2>
      <p className="puzzle-panel-text">{copy.intro}</p>
      <div className="puzzle-panel-riddle">
        <svg className="puzzle-panel-bird" viewBox="0 0 80 60" aria-hidden="true">
          <ellipse cx="50" cy="28" rx="24" ry="18" fill="currentColor" />
          <circle cx="29" cy="18" r="10" fill="currentColor" />
          <path d="M23 20 Q10 30 3 45" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M45 44 v10 h-6 M58 43 v11 h-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
        {copy.riddle.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p className="puzzle-panel-question">{copy.question}</p>
      </div>
      <p className="puzzle-panel-text">{copy.instruction}</p>
      <div className={`puzzle-panel-slots${isWrong ? ' is-wrong' : ''}`} aria-live="polite">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="puzzle-panel-slot">
            {letters[i] ?? ''}
          </span>
        ))}
      </div>
      <p className="puzzle-panel-message" role="status">
        {message}
      </p>
      <div className="puzzle-panel-actions">
        <button type="button" className="puzzle-panel-clear" onClick={onClear} disabled={letters.length === 0}>
          ↺ {copy.clear}
        </button>
        <button type="button" className="puzzle-panel-submit" onClick={onSubmit} disabled={letters.length < length}>
          ✓ {copy.submit}
        </button>
      </div>
    </section>
  )
}
