import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let browserClient: SupabaseClient | null = null

function readSupabaseUrl(): string | undefined {
  const value = import.meta.env.VITE_SUPABASE_URL?.trim()
  return value || undefined
}

function readPublishableKey(): string | undefined {
  const primary = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (primary) return primary
  const legacy = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()
  return legacy || undefined
}

/** URL과 Publishable 키가 모두 있는지 */
export function isSupabaseConfigured(): boolean {
  return Boolean(readSupabaseUrl() && readPublishableKey())
}

/**
 * 브라우저용 Supabase 클라이언트 (Publishable key만).
 * 환경 변수가 없으면 null — 게임은 기존처럼 localStorage만 사용합니다.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null

  const url = readSupabaseUrl()
  const publishableKey = readPublishableKey()
  if (!url || !publishableKey) return null

  if (!browserClient) {
    browserClient = createClient(url, publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  }

  return browserClient
}

/** `getSupabaseClient()`와 동일 — import 스타일용 별칭 */
export function createSupabaseBrowserClient(): SupabaseClient | null {
  return getSupabaseClient()
}