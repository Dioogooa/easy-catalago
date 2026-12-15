import { useLayoutEffect, useRef } from 'react'

type PanelMode = 'list' | 'editor' | 'order'

export function usePanelEntry(mode: PanelMode) {
  const region = useRef<HTMLElement>(null)
  const previous = useRef(mode)

  useLayoutEffect(()=>{
    const changed = previous.current!==mode
    previous.current = mode
    const panel = region.current
    if (!panel || !changed || mode==='order') return

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    if (!motion.matches) return

    const clearEntry = ()=>{
      delete panel.dataset.panelEntry
    }
    function finish(event: AnimationEvent) {
      if (event.target===panel && event.animationName===`panel-${mode}-in`) clearEntry()
    }

    panel.dataset.panelEntry = mode
    panel.addEventListener('animationend',finish)
    motion.addEventListener('change',clearEntry)
    return ()=>{
      clearEntry()
      panel.removeEventListener('animationend',finish)
      motion.removeEventListener('change',clearEntry)
    }
  },[mode])

  return region
}
