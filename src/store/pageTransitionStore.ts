import { create } from 'zustand'
import { playSfx, stopSfx } from '../lib/sfx'

type PageTransitionStore = {
  active: boolean
  guardSuspended: boolean
  overlayVisible: boolean
  begin: () => void
  end: () => void
  setOverlayVisible: (visible: boolean) => void
}

export const usePageTransitionStore = create<PageTransitionStore>((set) => ({
  active: false,
  guardSuspended: false,
  overlayVisible: false,
  begin: () => set({ active: true, guardSuspended: true }),
  end: () => set({ active: false, guardSuspended: false, overlayVisible: false }),
  setOverlayVisible: (overlayVisible) => set({ overlayVisible }),
}))

const FADE_MS = 400

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()))
}

export function preloadImages(urls: string[]): Promise<void> {
  const unique = [...new Set(urls.filter(Boolean))]
  if (unique.length === 0) return Promise.resolve()
  return Promise.all(
    unique.map(
      (url) =>
        new Promise<void>((resolve) => {
          const img = new Image()
          img.onload = () => resolve()
          img.onerror = () => resolve()
          img.src = url
        }),
    ),
  ).then(() => undefined)
}

type PageTransitionOptions = {
  alreadyLocked?: boolean
}

export async function runPageTransition(
  onMidpoint: () => void | Promise<void>,
  preload?: () => Promise<void>,
  options?: PageTransitionOptions,
): Promise<void> {
  const store = usePageTransitionStore.getState()
  if (store.active && !options?.alreadyLocked) return
  if (!options?.alreadyLocked) store.begin()
  const fadeMs = prefersReducedMotion() ? 150 : FADE_MS
  try {
    store.setOverlayVisible(true)
    playSfx('footsteps')
    await nextFrame()
    await sleep(fadeMs)
    await preload?.()
    await onMidpoint()
    await nextFrame()
    await nextFrame()
    await sleep(fadeMs)
  } finally {
    stopSfx('footsteps')
    if (!options?.alreadyLocked) store.end()
  }
}