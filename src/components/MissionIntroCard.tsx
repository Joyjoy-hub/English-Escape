import { useState } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'
import './MissionIntroCard.css'

/** 미션을 시작하기 전에 전체 목표를 알려 주는 안내판. 버튼을 눌러야 닫힙니다. */
export function MissionIntroCard() {
  const [visible, setVisible] = useState(true)

  if (!visible) return null

  return createPortal(
    <div className="mission-intro">
      <div className="mission-intro-card" role="dialog" aria-modal="true" aria-labelledby="mission-intro-title">
        <span className="mission-intro-stamp" aria-hidden="true">
          ✈
        </span>
        <h2 id="mission-intro-title">Escape the airport!</h2>
        <p>
          Find your lost passport and documents,
          <br />
          solve the puzzles, and get out of the airport!
        </p>
        <p className="mission-intro-ko">잃어버린 여권과 서류를 찾아 공항을 탈출하세요!</p>
        <button type="button" className="mission-intro-ready" autoFocus onClick={() => setVisible(false)}>
          I’m ready!
        </button>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
