'use client'

import { useSyncExternalStore } from 'react'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribe(listener: () => void) {
  const preference = window.matchMedia(reducedMotionQuery)
  preference.addEventListener('change',listener)
  return ()=>preference.removeEventListener('change',listener)
}

export function usePanelReducedMotion() {
  return useSyncExternalStore(subscribe,()=>window.matchMedia(reducedMotionQuery).matches,()=>true)
}
