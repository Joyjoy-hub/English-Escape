import { checkSupabaseConnection } from './checkSupabaseConnection'

let hasRun = false

/**
 * 개발 환경에서만 1회 — auth.getSession() API 성공 시에만 성공 로그.
 * 프로덕션·게임 UI에는 영향 없음.
 */
export function runDevSupabaseConnectionCheck(): void {
  if (!import.meta.env.DEV || hasRun) return
  hasRun = true

  void checkSupabaseConnection().then((result) => {
    if (result.ok) {
      console.log('Supabase 연결 성공!')
      return
    }
    console.error('Supabase 연결 실패:', result.code)
  })
}