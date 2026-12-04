/**
 * 게임의 모든 영어 음성 재생.
 * Supabase Edge Function `tts`(OpenRouter Speech API)가 만든 MP3를 재생합니다.
 * API Key는 서버에만 있고 이 파일에는 없습니다.
 */
import { useEffect } from 'react'

import { useSettingsStore } from '../../store/settingsStore'
import { duckMusic } from '../bgm'
import { applyEnglishVoice } from '../englishSpeech'

export type TtsCharacter = 'james' | 'liam' | 'announcer' | 'study' | 'emma' | 'sarah'
/** 서버(Edge Function)에 목소리가 등록된 캐릭터. emma·sarah는 Edge Function 재배포 후부터 서버 음성을 씁니다. */
const SERVER_VOICES = new Set<TtsCharacter>(['james', 'liam', 'announcer', 'study', 'emma', 'sarah'])
export type SpeakResult = 'ai' | 'browser' | 'muted' | 'failed' | 'stopped'

/** AI 음성을 만들지 못했을 때 브라우저 기본 음성을 쓸지 여부. false면 무음입니다. */
const BROWSER_FALLBACK = true
/** Supabase에 배포된 함수의 주소 이름 (…/functions/v1/<이름>). 코드는 supabase/functions/tts */
/** 목소리별 기본 크기(설정의 Voice 볼륨에 곱해집니다). 학습 화면의 study 목소리는 조금 작게 */
const CHARACTER_GAIN: Partial<Record<TtsCharacter, number>> = { study: 0.6 }
let currentCharacter: TtsCharacter | null = null
function gainFor(character: TtsCharacter | null): number {
  return (character && CHARACTER_GAIN[character]) ?? 1
}

const FUNCTION_SLUG = 'dynamic-api'
const REQUEST_TIMEOUT_MS = 15000
const RETRY_COOLDOWN_MS = 60000

const cache = new Map<string, Promise<string>>()
let player: HTMLAudioElement | null = null
let ticket = 0
let finishCurrent: ((result: SpeakResult) => void) | null = null
let blockedUntil = 0

// 재생 중에 설정의 음성 크기를 바꾸면 바로 반영합니다.
useSettingsStore.subscribe((state) => {
  if (player) player.volume = state.voiceVolume * gainFor(currentCharacter)
})

export function stopSpeaking(): void {
  ticket += 1
  duckMusic(false)
  player?.pause()
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  finishCurrent?.('stopped')
  finishCurrent = null
}

async function requestAudio(character: TtsCharacter, text: string): Promise<Response> {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY)?.trim()
  if (!url || !key) throw new Error('Supabase is not configured')

  const response = await fetch(`${url.replace(/\/$/, '')}/functions/v1/${FUNCTION_SLUG}`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ character, text }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (!response.ok) {
    // 403은 "목록에 없는 문장"이라 다른 문장은 계속 시도합니다.
    if (response.status !== 403) blockedUntil = Date.now() + RETRY_COOLDOWN_MS
    const detail = await response.text().catch(() => '')
    throw new Error(`TTS ${response.status}: ${detail.slice(0, 300)}`)
  }
  if (!response.headers.get('Content-Type')?.startsWith('audio/')) throw new Error('TTS did not return audio')
  return response
}

/** 같은 캐릭터의 같은 문장은 한 번만 받아 다시 사용합니다. */
function loadAudio(character: TtsCharacter, text: string): Promise<string> {
  const cacheKey = `${character}|${text}`
  const cached = cache.get(cacheKey)
  if (cached) return cached
  if (Date.now() < blockedUntil) return Promise.reject(new Error('TTS is temporarily unavailable'))

  const loading = requestAudio(character, text)
    .then((response) => response.blob())
    .then((blob) => URL.createObjectURL(blob))
  cache.set(cacheKey, loading)
  loading.catch(() => cache.delete(cacheKey))
  return loading
}

function playBrowserVoice(text: string, rate: number, done: (result: SpeakResult) => void) {
  if (!BROWSER_FALLBACK || !('speechSynthesis' in window)) {
    done('failed')
    return
  }
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.rate = rate
  utterance.volume = useSettingsStore.getState().voiceVolume * gainFor(currentCharacter)
  applyEnglishVoice(utterance)
  utterance.onend = () => done('browser')
  utterance.onerror = () => done('failed')
  window.speechSynthesis.speak(utterance)
}

/**
 * 이전 음성을 멈추고 새 문장을 재생합니다. 재생이 끝나면(실패 포함) 결과를 돌려주며,
 * 오류를 던지지 않으므로 게임 진행에는 영향이 없습니다.
 */
export function speak(character: TtsCharacter, text: string, { rate = 1 } = {}): Promise<SpeakResult> {
  stopSpeaking()
  if (!useSettingsStore.getState().soundEnabled) return Promise.resolve('muted')
  const mine = ticket
  currentCharacter = character
  duckMusic(true)

  return new Promise((resolve) => {
    finishCurrent = resolve
    const done = (result: SpeakResult) => {
      if (mine === ticket) {
        finishCurrent = null
        duckMusic(false)
      }
      resolve(result)
    }

    if (!SERVER_VOICES.has(character)) {
      currentCharacter = character
      playBrowserVoice(text, rate, done)
      return
    }

    loadAudio(character, text).then(
      (url) => {
        if (mine !== ticket) return
        player ??= new Audio()
        player.src = url
        player.playbackRate = rate
        currentCharacter = character
        player.volume = useSettingsStore.getState().voiceVolume * gainFor(character)
        player.onended = () => done('ai')
        player.onerror = () => done('failed')
        // 사용자가 화면을 누르기 전에는 브라우저가 자동 재생을 막을 수 있습니다.
        player.play().catch(() => done('failed'))
      },
      (error: unknown) => {
        if (mine !== ticket) return
        console.warn('[tts] AI voice unavailable:', error instanceof Error ? error.message : error)
        playBrowserVoice(text, rate, done)
      },
    )
  })
}

/**
 * 문장들의 음성을 미리 받아 둡니다. 무료 모델에 한꺼번에 요청하지 않도록 하나씩 받고,
 * 실패하면 멈춥니다. 재생은 하지 않습니다.
 */
export async function preloadSpeech(character: TtsCharacter, texts: string[]): Promise<void> {
  if (!SERVER_VOICES.has(character)) return
  for (const text of texts) {
    if (!useSettingsStore.getState().soundEnabled) return
    try {
      await loadAudio(character, text)
    } catch {
      return
    }
  }
}

/** 화면을 벗어나면 재생 중인 음성을 멈춥니다. */
export function useStopSpeechOnLeave(): void {
  useEffect(() => stopSpeaking, [])
}

/** 개발용 연결 테스트: 브라우저 콘솔에서 `testTts()` 또는 James 음성은 `testTts('james')` */
export async function testTts(name: string = 'liam'): Promise<void> {
  const character = name.toLowerCase() === 'james' ? 'james' : 'liam'
  const sentence =
    character === 'james'
      ? 'Hello. What is the purpose of your visit?'
      : "Go straight and turn right. You'll see the exit next to the information desk."
  stopSpeaking()
  blockedUntil = 0
  try {
    const response = await requestAudio(character, sentence)
    const source = response.headers.get('X-TTS-Cache')
    const voice = response.headers.get('X-TTS-Voice')
    const blob = await response.blob()
    const audio = new Audio(URL.createObjectURL(blob))
    await audio.play()
    console.log('OpenRouter Speech API 연결 성공!')
    console.info(`[tts] ${blob.size} bytes, cache: ${source}, voice: ${voice}`)
  } catch (error) {
    console.error('[tts] 테스트 실패:', error instanceof Error ? error.message : error)
  }
}

useSettingsStore.subscribe((state) => {
  if (!state.soundEnabled) stopSpeaking()
})
