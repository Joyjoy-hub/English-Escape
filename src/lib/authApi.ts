import type { AuthError } from '@supabase/supabase-js'

import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient'

export type AuthResult =
  | { ok: true; needsEmailConfirmation: boolean }
  | { ok: false; code: 'not_configured' | 'auth'; message: string }

function mapAuthError(error: AuthError): string {
  const text = error.message.toLowerCase()
  if (text.includes('invalid login credentials')) {
    return '이메일 또는 비밀번호가 올바르지 않아요.'
  }
  if (text.includes('email not confirmed')) {
    return '이메일 인증이 완료되지 않았어요. 받은 편지함의 인증 링크를 눌러 주세요.'
  }
  if (text.includes('user already registered')) {
    return '이미 가입된 이메일이에요. 로그인해 주세요.'
  }
  if (text.includes('password')) {
    return '비밀번호 형식을 확인해 주세요. (Supabase 프로젝트 설정 기준)'
  }
  return '로그인에 실패했어요. 잠시 후 다시 시도해 주세요.'
}

/** 비밀번호는 Supabase에만 전달하며 앱에 저장하지 않습니다. */
export async function signUpWithEmail(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, code: 'not_configured', message: 'Supabase 설정이 없어요.' }
  }
  const supabase = getSupabaseClient()
  if (!supabase) {
    return { ok: false, code: 'not_configured', message: 'Supabase 클라이언트를 쓸 수 없어요.' }
  }

  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) {
    return { ok: false, code: 'auth', message: mapAuthError(error) }
  }

  const needsEmailConfirmation = Boolean(data.user && !data.session)
  return { ok: true, needsEmailConfirmation }
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  if (!isSupabaseConfigured()) {
    return { ok: false, code: 'not_configured', message: 'Supabase 설정이 없어요.' }
  }
  const supabase = getSupabaseClient()
  if (!supabase) {
    return { ok: false, code: 'not_configured', message: 'Supabase 클라이언트를 쓸 수 없어요.' }
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return { ok: false, code: 'auth', message: mapAuthError(error) }
  }

  return { ok: true, needsEmailConfirmation: false }
}

export async function signOut(): Promise<void> {
  const supabase = getSupabaseClient()
  if (!supabase) return
  await supabase.auth.signOut()
}