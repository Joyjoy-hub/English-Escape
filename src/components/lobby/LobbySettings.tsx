import { useSettingsStore } from '../../store/settingsStore'

/** 로비 전용 영어 설정 창 (저장되는 값은 기존 설정과 같습니다) */
export function LobbySettings({ onClose }: { onClose: () => void }) {
  const settings = useSettingsStore()
  const rows = [
    ['Sound effects', settings.soundEnabled, settings.setSoundEnabled],
    ['Music', settings.musicEnabled, settings.setMusicEnabled],
    ['Subtitles', settings.subtitlesEnabled, settings.setSubtitlesEnabled],
    ['Hint sound', settings.hintSoundEnabled, settings.setHintSoundEnabled],
  ] as const

  return (
    <div className="lobby-settings" role="dialog" aria-label="Settings">
      {rows.map(([label, checked, setChecked]) => (
        <label key={label}>
          <span>{label}</span>
          <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} />
        </label>
      ))}
      <button type="button" className="lobby-chip" onClick={onClose}>
        Close
      </button>
    </div>
  )
}
