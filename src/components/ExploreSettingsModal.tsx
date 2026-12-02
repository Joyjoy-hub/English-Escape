import { createPortal } from 'react-dom'

import { getAppPortalRoot } from '../appPortal'

import { useSettingsStore } from '../store/settingsStore'
import './ExploreSettingsModal.css'

type ExploreSettingsModalProps = {
  isOpen: boolean
  onClose: () => void
  onOpenSurvivalKit?: () => void
}

type ToggleRowProps = {
  id: string
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}

function ToggleRow({ id, label, description, checked, onChange }: ToggleRowProps) {
  return (
    <label className="explore-settings-row" htmlFor={id}>
      <span className="explore-settings-copy">
        <strong>{label}</strong>
        <small>{description}</small>
      </span>
      <span className="explore-settings-switch">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="explore-settings-switch-ui" aria-hidden="true" />
      </span>
    </label>
  )
}

export function ExploreSettingsModal({ isOpen, onClose, onOpenSurvivalKit }: ExploreSettingsModalProps) {
  const soundEnabled = useSettingsStore((state) => state.soundEnabled)
  const musicEnabled = useSettingsStore((state) => state.musicEnabled)
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled)
  const setMusicEnabled = useSettingsStore((state) => state.setMusicEnabled)
  const voiceVolume = useSettingsStore((state) => state.voiceVolume)
  const setVoiceVolume = useSettingsStore((state) => state.setVoiceVolume)
  const resetSettings = useSettingsStore((state) => state.resetSettings)

  if (!isOpen) return null

  return createPortal(
    <div className="explore-settings-backdrop" onClick={onClose}>
      <div
        className="explore-settings-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="explore-settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="explore-settings-header">
          <h2 id="explore-settings-title">설정</h2>
          <button type="button" className="explore-settings-close" onClick={onClose}>
            닫기
          </button>
        </header>

        <div className="explore-settings-body">
          {onOpenSurvivalKit ? (
            <button type="button" className="explore-settings-kit" onClick={onOpenSurvivalKit}>
              <strong>Survival Kit</strong>
              <small>여행 영어 수첩 열기</small>
              <span aria-hidden="true">→</span>
            </button>
          ) : null}
          <ToggleRow
            id="setting-sound"
            label="효과음"
            description="버튼·정답 등 게임 효과음"
            checked={soundEnabled}
            onChange={setSoundEnabled}
          />
          <ToggleRow
            id="setting-music"
            label="배경음"
            description="공항 분위기 배경 음악"
            checked={musicEnabled}
            onChange={setMusicEnabled}
          />
          <label className="explore-settings-row explore-settings-row--slider" htmlFor="setting-voice-volume">
            <span className="explore-settings-copy">
              <strong>음성 크기</strong>
              <small>영어를 읽어 주는 목소리 크기</small>
            </span>
            <input
              id="setting-voice-volume"
              className="explore-settings-range"
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(voiceVolume * 100)}
              onChange={(event) => setVoiceVolume(Number(event.target.value) / 100)}
            />
          </label>
        </div>

        <footer className="explore-settings-footer">
          <button type="button" className="explore-settings-reset" onClick={resetSettings}>
            설정 초기화
          </button>
        </footer>
      </div>
    </div>,
    getAppPortalRoot(),
  )
}