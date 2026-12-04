import type { CSSProperties } from 'react'
import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../../appPortal'

const CONFETTI_COLORS = ['#e6c27a', '#d9534f', '#f6ead0', '#5fb98b', '#6aa8d8', '#f08fb0']

/** 양옆 아래 모서리에서 "펑" 하고 터지는 색종이. 위치·색·속도를 미리 정해 두어 다시 그려도 모양이 바뀌지 않아요. */
const CONFETTI: CSSProperties[] = Array.from({ length: 56 }, (_, i) => {
  const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280
  const fromLeft = i % 2 === 0
  const second = i % 7 === 0
  const side = `${(2 + r(8) * 2).toFixed(1)}cqw`
  return {
    [fromLeft ? 'left' : 'right']: side,
    background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    animationDelay: `${((second ? 1.5 : 0) + r(2) * 0.18).toFixed(2)}s`,
    animationDuration: `${(2.2 + r(3) * 1.2).toFixed(2)}s`,
    '--dx': `${((fromLeft ? 1 : -1) * (8 + r(4) * 34)).toFixed(1)}cqw`,
    '--peak': `${(18 + r(9) * 30).toFixed(1)}cqw`,
    '--spin': `${Math.round(360 + r(5) * 720)}deg`,
    width: `${(0.7 + r(6) * 0.5).toFixed(2)}cqw`,
    height: `${(1.1 + r(7) * 0.9).toFixed(2)}cqw`,
  } as CSSProperties
})

type EscapeCelebrationProps = {
  kicker?: string
  title: string
  stampLabel: string
  stampValue: string
  line?: string
  /** 영어 줄 아래의 한국어 뜻 (선택) */
  lineKo?: string
  welcome: string
  onContinue: () => void
}

/** 미션 성공 팝업(폭죽 + 도장). 공항 탈출과 숙소 도착이 함께 씁니다. */
export function EscapeCelebration({
  kicker = 'CONGRATULATIONS!',
  title,
  stampLabel,
  stampValue,
  line,
  lineKo,
  welcome,
  onContinue,
}: EscapeCelebrationProps) {
  return createPortal(
    <div className="escape-done">
      <div className="escape-confetti" aria-hidden="true">
        {CONFETTI.map((piece, index) => (
          <i key={index} style={piece} />
        ))}
      </div>
      <div className="escape-done-card" role="dialog" aria-modal="true" aria-labelledby="escape-title">
        <p className="escape-done-kicker">{kicker}</p>
        <h2 id="escape-title">{title}</h2>
        <div className="escape-done-stamp">
          <span>{stampLabel}</span>
          <b>{stampValue}</b>
        </div>
        {line ? (
          <div className="escape-done-lines">
            <p>{line}</p>
            {lineKo ? <small>{lineKo}</small> : null}
          </div>
        ) : null}
        <p className="escape-done-welcome">{welcome}</p>
        <button type="button" className="escape-done-button" onClick={onContinue}>
          Continue →
        </button>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}
