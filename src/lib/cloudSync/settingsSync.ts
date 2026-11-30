import type { UserSettingsRow } from '../../types/supabaseDatabase'
import { useSettingsStore } from '../../store/settingsStore'
import { getSupabaseClient } from '../supabaseClient'

export async function fetchUserSettings(userId: string): Promise<{
  row: UserSettingsRow | null
  error: string | null
}> {
  const supabase = getSupabaseClient()
  if (!supabase) return { row: null, error: 'not_configured' }

  const { data, error } = await supabase
    .from('user_settings')
    .select('user_id, sound_enabled, music_enabled, subtitles_enabled, hint_sound_enabled, updated_at')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) return { row: null, error: error.message }
  return { row: data as UserSettingsRow | null, error: null }
}

export function applyUserSettings(row: UserSettingsRow): void {
  useSettingsStore.setState({
    soundEnabled: row.sound_enabled,
    musicEnabled: row.music_enabled,
    subtitlesEnabled: row.subtitles_enabled,
    hintSoundEnabled: row.hint_sound_enabled,
  })
}

export async function upsertUserSettings(userId: string): Promise<string | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return 'not_configured'

  const state = useSettingsStore.getState()
  const { error } = await supabase.from('user_settings').upsert(
    {
      user_id: userId,
      sound_enabled: state.soundEnabled,
      music_enabled: state.musicEnabled,
      subtitles_enabled: state.subtitlesEnabled,
      hint_sound_enabled: state.hintSoundEnabled,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  )

  return error?.message ?? null
}