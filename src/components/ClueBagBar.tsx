import type { CollectedClue } from '../store/gameStore'
import './ClueBagBar.css'

const DEFAULT_SLOT_IDS = ['desk', 'months', 'group']

type ClueBagBarProps = {
  clues: CollectedClue[]
  statusMessage: string
  /** 단서 칸으로 쓸 단서 id. 없으면 공항 미션의 세 칸 */
  slotIds?: string[]
}

export function ClueBagBar({ clues, statusMessage, slotIds = DEFAULT_SLOT_IDS }: ClueBagBarProps) {
  const count = slotIds.filter((id) => clues.some((clue) => clue.id === id)).length

  return (
    <div className="clue-bag-bar" aria-label="Clue bag">
      <span className="clue-bag-bar__count">Clue bag {count}/{slotIds.length}</span>
      {slotIds.map((id) => {
        const clue = clues.find((item) => item.id === id)
        return (
          <span key={id} className={clue && clue.value.length > 3 ? 'clue-bag-bar__slot clue-bag-bar__slot--long' : 'clue-bag-bar__slot'} aria-label={clue ? `Clue ${clue.value}` : 'Empty slot'}>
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