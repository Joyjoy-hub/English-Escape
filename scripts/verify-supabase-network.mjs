/**
 * Supabase API 네트워크 검증 (테이블 조회 없음, 키 값 출력 없음)
 */
import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { createClient } from '@supabase/supabase-js'

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return {}
  const out = {}
  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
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
const env = {
  ...loadEnvFile(resolve(root, '.env')),
  ...loadEnvFile(resolve(root, '.env.local')),
}

const url = env.VITE_SUPABASE_URL?.trim().replace(/\/$/, '')
const publishableKey =
  env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || env.VITE_SUPABASE_ANON_KEY?.trim()

if (!url || !publishableKey) {
  console.log('RESULT: FAIL')
  console.log('ERROR_TYPE: not_configured')
  console.log('DETAIL: VITE_SUPABASE_URL 또는 VITE_SUPABASE_PUBLISHABLE_KEY 누락')
  process.exit(1)
}

const authHeaders = {
  apikey: publishableKey,
  Authorization: `Bearer ${publishableKey}`,
}

let sessionOk = false

try {
  const healthRes = await fetch(`${url}/auth/v1/health`, {
    method: 'GET',
    headers: authHeaders,
  })
  console.log(`HTTP GET /auth/v1/health: ${healthRes.status} ${healthRes.statusText}`)
} catch (cause) {
  const message = cause instanceof Error ? cause.message : 'network_error'
  console.log('HTTP GET /auth/v1/health: FAILED')
  console.log(`ERROR_TYPE: network (${message})`)
}

const supabase = createClient(url, publishableKey)
const { error } = await supabase.auth.getSession()

if (error) {
  console.log('SUPABASE auth.getSession: FAIL')
  console.log(`ERROR_TYPE: ${error.name || 'auth'}`)
  console.log(`DETAIL: ${error.message}`)
  const status = error.status ?? error.code
  if (status != null) console.log(`HTTP_OR_CODE: ${status}`)
} else {
  sessionOk = true
  console.log('SUPABASE auth.getSession: OK (세션 없음 허용)')
}

if (sessionOk) {
  console.log('RESULT: SUCCESS')
  process.exit(0)
}

console.log('RESULT: FAIL')
process.exit(1)