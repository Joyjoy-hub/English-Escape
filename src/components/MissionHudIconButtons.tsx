import './MissionHudIconButtons.css'

type HudIconButtonProps = {
  onClick: () => void
  disabled?: boolean
  className?: string
}

export function HudHintButton({ onClick, disabled, className }: HudIconButtonProps) {
  return (
    <button
      type="button"
      className={['mission-hud-icon-btn mission-hud-hint', className].filter(Boolean).join(' ')}
      aria-label="Hint"
      disabled={disabled}
      onClick={onClick}
    >
      <svg className="mission-hud-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="11" cy="11" r="5.75" />
        <path d="M15.25 15.25 20 20" strokeLinecap="round" />
      </svg>
    </button>
  )
}

export function HudSettingsButton({ onClick, disabled, className }: HudIconButtonProps) {
  return (
    <button
      type="button"
      className={['mission-hud-icon-btn mission-hud-settings', className].filter(Boolean).join(' ')}
      aria-label="Settings"
      disabled={disabled}
      onClick={onClick}
    >
      <svg className="mission-hud-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.07 7.07 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 1h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.58.22-1.13.52-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.02a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.14.24.43.34.69.22l2.39-.96c.5.42 1.05.72 1.63.94l.36 2.54c.05.28.27.48.49.48h3.8c.22 0 .44-.2.49-.48l.36-2.54c.58-.22 1.13-.52 1.63-.94l2.39.96c.26.12.55.02.69-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" />
      </svg>
    </button>
  )
}