import type { CollectedClue, GameStep, MistakeRecord, SlotProgress } from '../store/gameStore'

export type ReviewItemRow = {
  id: string
  user_id: string
  mission_id: string
  mine: string
  natural_expression: string
  created_at: string
}

export type GameSaveRow = {
  id: string
  user_id: string
  mission_id: string
  step: GameStep
  clues: CollectedClue[]
  unlocked_lock_ids: string[]
  slots: SlotProgress
  mistakes: MistakeRecord[]
  hint_count: number
  updated_at: string
}

export type UserSettingsRow = {
  user_id: string
  sound_enabled: boolean
  music_enabled: boolean
  subtitles_enabled: boolean
  hint_sound_enabled: boolean
  updated_at: string
}