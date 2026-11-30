/**
 * Node에서 .env.local 을 읽어 Supabase 연결만 검사 (키는 출력하지 않음).
 * 사용: npm run check:supabase
 */
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return {}
  const lines = readFileSync(filePath, 'utf8').split(/\r?\n/)
  const out = {}
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    out[key] = value
  }
  return out
}

const root = resolve(import.meta.dirname, '..')
const local = loadEnvFile(resolve(root, '.env.local'))
const envFile = loadEnvFile(resolve(root, '.env'))
const env = { ...envFile, ...local }

const url = env.VITE_SUPABASE_URL?.trim()
const publishableKey =
  env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || env.VITE_SUPABASE_ANON_KEY?.trim()

if (!url || !publishableKey) {
  console.error(
    '설정 없음: .env.local 에 VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY 를 넣으세요. (.env.example 참고)',
  )
  process.exit(1)
}

if (/service_role/i.test(publishableKey)) {
  console.error(
    '오류: Service Role Key 는 브라우저·이 스크립트에 넣지 마세요. Publishable 키만 사용하세요.',
  )
  process.exit(1)
}

const supabase = createClient(url, publishableKey)
const { error } = await supabase.auth.getSession()

if (error) {
  console.error('연결 실패:', error.message)
  process.exit(1)
}

console.log('OK: Supabase에 연결되었습니다. (세션 없음 = 정상)')