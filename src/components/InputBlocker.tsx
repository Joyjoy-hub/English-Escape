import { usePageTransitionStore } from '../store/pageTransitionStore'
import './InputBlocker.css'

export function InputBlocker() {
  const locked = usePageTransitionStore((state) => state.active)
  if (!locked) return null
  return <div className="input-blocker" aria-hidden="true" />
}