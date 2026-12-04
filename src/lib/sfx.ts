/**
 * 효과음. 설정의 Sound(soundEnabled)를 끄면 나지 않습니다.
 *  - click         : 버튼을 누를 때  → public/audio/click.mp3
 *  - footsteps     : 장면을 옮겨 갈 때(화면이 어두워졌다 밝아지는 동안) → public/audio/footsteps.mp3
 *  - doorBell      : 새 인물이 찾아올 때(Emma → Sarah)   → public/audio/door-bell-once.mp3
 *  - escapeSuccess : 공항 탈출 성공 팝업   → public/audio/escape-success.mp3
 * 파일이 없거나 재생이 막혀 있어도 조용히 넘어갑니다.
 */
import { useSettingsStore } from '../store/settingsStore'
import { holdMusic } from './bgm'

export type SfxName = 'click' | 'footsteps' | 'doorBell' | 'escapeSuccess'

const FILES: Record<SfxName, { src: string; volume: number }> = {
  click: { src: '/audio/click.mp3', volume: 0.7 },
  footsteps: { src: '/audio/footsteps.mp3', volume: 0.5 },
  doorBell: { src: '/audio/door-bell-once.mp3', volume: 0.8 },
  escapeSuccess: { src: '/audio/escape-success.mp3', volume: 0.75 },
}

const players: Partial<Record<SfxName, HTMLAudioElement>> = {}
let stopTimer: number | undefined

function get(name: SfxName): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null
  let player = players[name]
  if (!player) {
    player = new Audio(FILES[name].src)
    player.preload = 'auto'
    players[name] = player
  }
  return player
}

export function playSfx(name: SfxName): void {
  if (!useSettingsStore.getState().soundEnabled) return
  const player = get(name)
  if (!player) return
  try {
    player.currentTime = 0
    player.volume = FILES[name].volume
    if (name === 'escapeSuccess') {
      // 탈출 성공 음악이 나오는 동안에는 배경음악을 멈추고, 끝나면 다시 틀어 줍니다.
      holdMusic(true)
      const release = () => holdMusic(false)
      player.addEventListener('ended', release, { once: true })
      player.addEventListener('error', release, { once: true })
    }
    void player.play().catch(() => holdMusic(false))
  } catch {
    /* 소리가 안 나도 게임은 계속 */
  }
}

export function stopSfx(name: SfxName, fadeMs = 250): void {
  const player = players[name]
  if (!player || player.paused) return
  const start = player.volume
  const steps = 5
  let i = 0
  window.clearInterval(stopTimer)
  stopTimer = window.setInterval(() => {
    i += 1
    player.volume = Math.max(0, start * (1 - i / steps))
    if (i >= steps) {
      window.clearInterval(stopTimer)
      player.pause()
      player.currentTime = 0
    }
  }, fadeMs / steps)
}

/** 모든 <button>(과 role=button)을 누를 때 딸깍 소리 */
function installClickSound(): void {
  if (typeof document === 'undefined') return
  get('click')
  document.addEventListener(
    'pointerdown',
    (event) => {
      const target = event.target as Element | null
      const button = target?.closest?.('button, [role="button"]') as HTMLButtonElement | null
      if (!button || button.disabled || button.getAttribute('aria-disabled') === 'true') return
      playSfx('click')
    },
    true,
  )
}
installClickSound()
