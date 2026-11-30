import type { CSSProperties } from 'react'

import type { ExitSceneObject } from '../../types/mission'
import './ExitDoor.css'

type ExitDoorProps = {
  door: ExitSceneObject
  isOpen: boolean
  onClick: () => void
}

export function ExitDoor({ door, isOpen, onClick }: ExitDoorProps) {
  const style: CSSProperties = {
    left: `${door.leftPercent}%`,
    top: `${door.topPercent}%`,
    width: `${door.widthPercent}%`,
  }

  return (
    <button
      type="button"
      className={isOpen ? 'exit-door is-open' : 'exit-door'}
      style={style}
      aria-label={door.label}
      onClick={onClick}
    >
      <img className="exit-door-size" src={door.image} alt="" />
      <img className="exit-door-leaf exit-door-leaf--left" src={door.image} alt="" />
      <img className="exit-door-leaf exit-door-leaf--right" src={door.image} alt="" />
    </button>
  )
}