import type { CollectedClue } from '../store/gameStore'
import './ClueBagBar.css'

const BAG_SLOT_IDS = ['desk', 'months', 'group'] as const

type ClueBagBarProps = {
  clues: CollectedClue[]
  statusMessage: string
}

export function ClueBagBar({ clues, statusMessage }: ClueBagBarProps) {
  const count = BAG_SLOT_IDS.filter((id) => clues.some((clue) => clue.id === id)).length

  return (
    <div className="clue-bag-bar" aria-label="Clue bag">
      <span className="clue-bag-bar__count">Clue bag {count}/3</span>
      {BAG_SLOT_IDS.map((id) => {
        const clue = clues.find((item) => item.id === id)
        return (
          <span key={id} className="clue-bag-bar__slot" aria-label={clue ? `Clue ${clue.value}` : 'Empty slot'}>
            {clue?.value ?? '?'}
          </span>
        )
      })}
      <span className="clue-bag-bar__msg" role="status">
        {statusMessage}
      </span>
    </div>
  )
}