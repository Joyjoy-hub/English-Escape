import { missions } from '../../data/missions'
import { resolveMission } from '../../data/missions/resolveMission'
import type { GameSaveRow } from '../../types/supabaseDatabase'
import { useGameStore } from '../../store/gameStore'
import type { SlotProgress } from '../../store/gameStore'
import { getSupabaseClient } from '../supabaseClient'

export async function fetchLatestGameSave(userId: string): Promise<{
  row: GameSaveRow | null
  error: string | null
}> {
  const supabase = getSupabaseClient()
  if (!supabase) return { row: null, error: 'not_configured' }

  const { data, error } = await supabase
    .from('game_saves')
    .select(
      'id, user_id, mission_id, step, clues, unlocked_lock_ids, slots, mistakes, hint_count, updated_at',
    )
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) return { row: null, error: error.message }
  if (!data) return { row: null, error: null }
  return { row: data as GameSaveRow, error: null }
}

export function applyGameSaveRow(row: GameSaveRow): boolean {
  const missionMeta = missions.find((item) => item.id === row.mission_id)
  if (!missionMeta) return false

  const mission = resolveMission(missionMeta)
  useGameStore.setState({
    mission,
    step: row.step,
    clues: row.clues ?? [],
    unlockedLockIds: row.unlocked_lock_ids ?? [],
    slots: { purpose: false, duration: false, lodging: false, declare: false, ...(row.slots as Partial<SlotProgress> | null) },
    mistakes: row.mistakes ?? [],
    hintCount: row.hint_count ?? 0,
  })
  return true
}

export async function upsertGameSave(userId: string): Promise<string | null> {
  const state = useGameStore.getState()
  if (!state.mission) return null

  const supabase = getSupabaseClient()
  if (!supabase) return 'not_configured'

  const { error } = await supabase.from('game_saves').upsert(
    {
      user_id: userId,
      mission_id: state.mission.id,
      step: state.step,
      clues: state.clues,
      unlocked_lock_ids: state.unlockedLockIds,
      slots: state.slots,
      mistakes: state.mistakes,
      hint_count: state.hintCount,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,mission_id' },
  )

  return error?.message ?? null
}