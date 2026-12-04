import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

type SettingsState = {
  soundEnabled: boolean
  musicEnabled: boolean
  subtitlesEnabled: boolean
  hintSoundEnabled: boolean
  /** 영어 읽어 주는 목소리(James·Liam 등) 크기. 0~1 */
  voiceVolume: number
}

type SettingsActions = {
  setSoundEnabled: (enabled: boolean) => void
  setMusicEnabled: (enabled: boolean) => void
  setSubtitlesEnabled: (enabled: boolean) => void
  setHintSoundEnabled: (enabled: boolean) => void
  setVoiceVolume: (volume: number) => void
  resetSettings: () => void
}

type SettingsStore = SettingsState & SettingsActions

const defaults: SettingsState = {
  soundEnabled: true,
  musicEnabled: true,
  subtitlesEnabled: true,
  hintSoundEnabled: true,
  voiceVolume: 0.7,
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaults,

      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setMusicEnabled: (musicEnabled) => set({ musicEnabled }),
      setSubtitlesEnabled: (subtitlesEnabled) => set({ subtitlesEnabled }),
      setHintSoundEnabled: (hintSoundEnabled) => set({ hintSoundEnabled }),
      setVoiceVolume: (volume) => set({ voiceVolume: Math.min(1, Math.max(0, volume)) }),
      resetSettings: () => set(defaults),
    }),
    {
      name: 'english-escape-settings',
      storage: createJSONStorage(() => localStorage),
      // 배경음악 켜짐/꺼짐은 저장하지 않습니다. 새로 접속하면 항상 켜진 상태로 시작합니다.
      partialize: ({ musicEnabled: _music, ...rest }) => rest,
      merge: (persisted, current) => ({ ...current, ...(persisted as object), musicEnabled: true }),
    },
  ),
)