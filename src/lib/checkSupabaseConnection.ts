import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient'

export type SupabaseCheckResult =
  | { ok: true; message: string }
  | { ok: false; code: 'not_configured' | 'client' | 'network'; message: string }

/**
 * 테이블 없이도 동작하는 연결 확인 — auth.getSession()만 호출합니다.
 * Service Role / Secret Key는 사용하지 않습니다.
 */
export async function checkSupabaseConnection(): Promise<SupabaseCheckResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      code: 'not_configured',
      message:
        'VITE_SUPABASE_URL 과 VITE_SUPABASE_PUBLISHABLE_KEY 를 프로젝트 루트 .env.local 에 설정한 뒤 dev 서버를 재시작하세요.',
    }
  }

  const supabase = getSupabaseClient()
  if (!supabase) {
    return { ok: false, code: 'client', message: 'Supabase 클라이언트를 생성하지 못했습니다.' }
  }

  try {
    const { error } = await supabase.auth.getSession()
    if (error) {
      return { ok: false, code: 'network', message: error.message }
    }
    return {
      ok: true,
      message: 'Supabase API에 연결되었습니다. (로그인 전이면 세션 없음이 정상입니다.)',
    }
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : '알 수 없는 오류'
    return { ok: false, code: 'network', message }
  }
}