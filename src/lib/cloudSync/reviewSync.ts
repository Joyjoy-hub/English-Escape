import { getSupabaseClient } from '../supabaseClient'
import type { ReviewItem } from '../../store/reviewStore'
import type { ReviewItemRow } from '../../types/supabaseDatabase'

function rowToItem(row: ReviewItemRow): ReviewItem {
  return {
    id: row.id,
    missionId: row.mission_id,
    mine: row.mine,
    natural: row.natural_expression,
    createdAt: row.created_at,
  }
}

export async function fetchReviewItemsForUser(userId: string): Promise<{
  items: ReviewItem[]
  error: string | null
}> {
  const supabase = getSupabaseClient()
  if (!supabase) return { items: [], error: 'not_configured' }

  const { data, error } = await supabase
    .from('review_items')
    .select('id, user_id, mission_id, mine, natural_expression, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) return { items: [], error: error.message }
  return { items: (data ?? []).map((row) => rowToItem(row as ReviewItemRow)), error: null }
}

export async function upsertReviewItems(userId: string, items: ReviewItem[]): Promise<string | null> {
  if (items.length === 0) return null
  const supabase = getSupabaseClient()
  if (!supabase) return 'not_configured'

  const rows = items.map((item) => ({
    id: item.id,
    user_id: userId,
    mission_id: item.missionId,
    mine: item.mine,
    natural_expression: item.natural,
    created_at: item.createdAt,
  }))

  const { error } = await supabase.from('review_items').upsert(rows, { onConflict: 'id' })
  return error?.message ?? null
}

export async function deleteReviewItem(userId: string, id: string): Promise<string | null> {
  const supabase = getSupabaseClient()
  if (!supabase) return 'not_configured'

  const { error } = await supabase.from('review_items').delete().eq('id', id).eq('user_id', userId)
  return error?.message ?? null
}