import { useState } from 'react'

import { useSettingsStore } from '../../store/settingsStore'
import { SurvivalKitModal } from '../SurvivalKitModal'

/** 로비 전용 영어 설정 창 (저장되는 값은 기존 설정과 같습니다) */
export function LobbySettings({ onClose }: { onClose: () => void }) {
  const settings = useSettingsStore()
  const [kitOpen, setKitOpen] = useState(false)
  const rows = [
    ['Sound effects', settings.soundEnabled, settings.setSoundEnabled],
    ['Music', settings.musicEnabled, settings.setMusicEnabled],
  ] as const

  // 수첩을 닫으면 설정 창도 함께 닫아 게임 화면으로 돌아갑니다.
  if (kitOpen) return <SurvivalKitModal isOpen onClose={onClose} />

  return (
    <div className="lobby-settings" role="dialog" aria-label="Settings">
      <button type="button" className="lobby-settings-kit" onClick={() => setKitOpen(true)}>
        <strong>Survival Kit</strong>
        <span aria-hidden="true">→</span>
      </button>
      {rows.map(([label, checked, setChecked]) => (
        <label key={label}>
          <span>{label}</span>
          <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
        </label>
      ))}
      <label>
        <span>Voice volume</span>
        <input
          className="lobby-settings-range"
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(settings.voiceVolume * 100)}
          onChange={(event) => settings.setVoiceVolume(Number(event.target.value) / 100)}
        />
      </label>
      <button type="button" className="lobby-chip" onClick={onClose}>
        Close
      </button>
    </div>
  )
}
