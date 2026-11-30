/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase Project URL (공개) */
  readonly VITE_SUPABASE_URL?: string
  /** Supabase Publishable key — 브라우저용만 */
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  /** 이전 이름 (호환) */
  readonly VITE_SUPABASE_ANON_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}