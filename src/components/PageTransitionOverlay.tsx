import { usePageTransitionStore } from '../store/pageTransitionStore'
import './PageTransitionOverlay.css'

export function PageTransitionOverlay() {
  const overlayVisible = usePageTransitionStore((state) => state.overlayVisible)
  const active = usePageTransitionStore((state) => state.active)
  if (!active) return null

  return (
    <div
      className={overlayVisible ? 'page-transition-overlay is-visible' : 'page-transition-overlay'}
      aria-hidden="true"
    />
  )
}