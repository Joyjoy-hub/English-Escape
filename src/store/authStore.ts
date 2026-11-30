import type { Session, User } from '@supabase/supabase-js'
import { create } from 'zustand'

import { getSupabaseClient } from '../lib/supabaseClient'

type AuthState = {
  user: User | null
  session: Session | null
  ready: boolean
  setFromSession: (session: Session | null) => void
  setReady: (ready: boolean) => void
  reset: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  ready: false,

  setFromSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
    }),

  setReady: (ready) => set({ ready }),

  reset: () => set({ user: null, session: null }),
}))

/** Supabase Auth 세션 동기화 — persistSession으로 새로고침 후에도 유지 */
export function subscribeToAuthChanges(): () => void {
  const supabase = getSupabaseClient()
  if (!supabase) {
    useAuthStore.getState().setReady(true)
    return () => {}
  }

  void supabase.auth.getSession().then(({ data }) => {
    useAuthStore.getState().setFromSession(data.session)
    useAuthStore.getState().setReady(true)
  })

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    useAuthStore.getState().setFromSession(session)
    useAuthStore.getState().setReady(true)
  })

  return () => data.subscription.unsubscribe()
}