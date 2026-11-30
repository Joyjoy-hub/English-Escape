import './LetterNote.css'

type LetterNoteProps = {
  rows: string[][]
  usedIndexes: number[]
  disabled: boolean
  onPick: (index: number) => void
}

/** 왼쪽 알파벳 쪽지 */
export function LetterNote({ rows, usedIndexes, disabled, onPick }: LetterNoteProps) {
  const columns = rows[0]?.length ?? 1

  return (
    <section className="letter-note" aria-label="Letter note">
      <svg className="letter-note-fern" viewBox="0 0 120 60" aria-hidden="true">
        <path d="M6 52 Q60 40 114 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        {[20, 32, 44, 56, 68, 80, 92].map((x, i) => {
          const y = 52 - (x - 6) * 0.34 - i * 0.8
          const size = 13 - i
          return (
            <g key={x} fill="currentColor">
              <ellipse cx={x + 2} cy={y - size * 0.7} rx={size * 0.34} ry={size} transform={`rotate(18 ${x + 2} ${y - size * 0.7})`} />
              <ellipse cx={x + 10} cy={y + size * 0.4} rx={size} ry={size * 0.34} transform={`rotate(14 ${x + 10} ${y + size * 0.4})`} />
            </g>
          )
        })}
      </svg>
      <div className="letter-note-grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {rows.flat().map((letter, index) => {
          const used = usedIndexes.includes(index)
          return (
            <button
              key={index}
              type="button"
              className={`letter-note-tile${used ? ' is-used' : ''}`}
              disabled={disabled || used}
              onClick={() => onPick(index)}
              aria-label={`Letter ${letter}`}
            >
              {letter}
            </button>
          )
        })}
      </div>
    </section>
  )
}
