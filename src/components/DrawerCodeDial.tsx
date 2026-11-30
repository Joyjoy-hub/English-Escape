import { useCallback, useState, type KeyboardEvent } from 'react'

import './DrawerCodeDial.css'

type DrawerCodeDialProps = {
  digits: [number, number, number]
  onChange: (digits: [number, number, number]) => void
  shake: boolean
  disabled?: boolean
}

function cycleDigit(value: number, delta: number): number {
  return (value + delta + 10) % 10
}

export function DrawerCodeDial({ digits, onChange, shake, disabled }: DrawerCodeDialProps) {
  const [focusIndex, setFocusIndex] = useState(0)

  const updateDigit = useCallback(
    (index: number, delta: number) => {
      if (disabled) return
      const next = [...digits] as [number, number, number]
      next[index] = cycleDigit(next[index], delta)
      onChange(next)
    },
    [digits, disabled, onChange],
  )

  function onDigitKeyDown(index: number, event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      updateDigit(index, 1)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      updateDigit(index, -1)
      return
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setFocusIndex(Math.max(0, index - 1))
      return
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      setFocusIndex(Math.min(2, index + 1))
    }
  }

  return (
    <div
      className={['drawer-lock', shake ? 'is-shake' : ''].filter(Boolean).join(' ')}
      role="group"
      aria-label="Three-digit code"
    >
      {digits.map((digit, index) => (
        <div key={index} className="drawer-wheel">
          <button
            type="button"
            className="drawer-wheel-step"
            aria-label={`Digit ${index + 1} up`}
            disabled={disabled}
            onClick={() => updateDigit(index, 1)}
          >
            ▲
          </button>
          <div
            className={['drawer-digit', focusIndex === index ? 'is-focused' : ''].filter(Boolean).join(' ')}
            role="spinbutton"
            tabIndex={disabled ? -1 : 0}
            aria-label={`Digit ${index + 1}`}
            aria-valuemin={0}
            aria-valuemax={9}
            aria-valuenow={digit}
            onFocus={() => setFocusIndex(index)}
            onKeyDown={(event) => onDigitKeyDown(index, event)}
          >
            {digit}
          </div>
          <button
            type="button"
            className="drawer-wheel-step"
            aria-label={`Digit ${index + 1} down`}
            disabled={disabled}
            onClick={() => updateDigit(index, -1)}
          >
            ▼
          </button>
        </div>
      ))}
    </div>
  )
}

export function digitsToCode(digits: [number, number, number]): string {
  return digits.map(String).join('')
}