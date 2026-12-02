/**
 * 배경음악. 화면에 따라 두 곡을 바꿔 틀고, 곡이 바뀔 때는 서서히 줄였다 키웁니다.
 *  - opening: 첫 화면(/)과 계정 화면(/auth)  → public/audio/opening.mp3
 *  - game   : 나머지 모든 게임 화면          → public/audio/bgm.mp3
 * - 브라우저 규칙상 사용자가 화면을 처음 누른 뒤부터 재생됩니다.
 * - 설정의 Music(musicEnabled)을 끄면 멈춥니다.
 * - James·Liam 등의 음성이 나오는 동안에는 소리를 줄입니다(duckMusic).
 * - 파일이 없으면 조용히 아무 일도 하지 않습니다.
 */
import { useSettingsStore } from '../store/settingsStore'

export type MusicScene = 'opening' | 'game'

/** 두 곡의 원래 크기에 맞춰 게임 화면에서는 음성이 잘 들리도록 조금 작게 맞춘 기준 음량 */
const TRACKS: Record<MusicScene, { src: string; volume: number }> = {
  opening: { src: '/audio/opening.mp3', volume: 0.28 },
  game: { src: '/audio/bgm.mp3', volume: 0.24 },
}
/** 음성이 나올 때는 기준 음량의 8%까지 확 줄입니다 */
const DUCK_RATIO = 0.08
const FADE_STEP_MS = 60
const FADE_UP = 0.02
const FADE_DOWN = 0.06

const players: Partial<Record<MusicScene, HTMLAudioElement>> = {}
const broken = new Set<MusicScene>()
let scene: MusicScene = 'opening'
let started = false
let ducked = false
let held = false
let fadeTimer: number | undefined

function targetVolume(which: MusicScene): number {
  if (which !== scene) return 0
  if (!useSettingsStore.getState().musicEnabled || held) return 0
  const base = TRACKS[which].volume
  return ducked ? base * DUCK_RATIO : base
}

function playerFor(which: MusicScene): HTMLAudioElement | null {
  if (broken.has(which)) return null
  let player = players[which]
  if (!player) {
    player = new Audio(TRACKS[which].src)
    player.loop = true
    player.volume = 0
    player.addEventListener('error', () => broken.add(which))
    players[which] = player
  }
  return player
}

function tick(): void {
  let moving = false
  for (const which of Object.keys(TRACKS) as MusicScene[]) {
    const player = players[which]
    if (!player) continue
    const goal = targetVolume(which)
    const diff = goal - player.volume
    const step = diff < 0 ? FADE_DOWN : FADE_UP
    if (Math.abs(diff) <= step) {
      player.volume = goal
      if (goal === 0 && !player.paused) player.pause()
    } else {
      player.volume = Math.min(1, Math.max(0, player.volume + Math.sign(diff) * step))
      moving = true
    }
  }
  if (!moving) {
    window.clearInterval(fadeTimer)
    fadeTimer = undefined
  }
}

function update(): void {
  if (!started) return
  if (useSettingsStore.getState().musicEnabled && !held) {
    const player = playerFor(scene)
    if (player && player.paused) void player.play().catch(() => undefined)
  }
  if (fadeTimer === undefined) fadeTimer = window.setInterval(tick, FADE_STEP_MS)
}

/** 화면이 바뀔 때 어떤 곡을 틀지 알려 줍니다. */
export function setMusicScene(next: MusicScene): void {
  if (scene === next) return
  scene = next
  update()
}

/** 음성 재생 중에는 true, 끝나면 false */
export function duckMusic(on: boolean): void {
  ducked = on
  update()
}

/** 효과음(탈출 성공 등)이 나오는 동안 배경음악을 멈추려면 true, 끝나면 false */
export function holdMusic(on: boolean): void {
  held = on
  update()
}

function startOnFirstTouch(): void {
  started = true
  update()
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', startOnFirstTouch, { once: true })
  window.addEventListener('keydown', startOnFirstTouch, { once: true })
  useSettingsStore.subscribe((state, prev) => {
    if (state.musicEnabled !== prev.musicEnabled) update()
  })
}
