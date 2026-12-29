import { useEffect, useEffectEvent, type RefObject } from 'react'
import { starterPalettes } from '@/lib/design'

type Palette = (typeof starterPalettes)[number]
type Point = { x: number; y: number }

function adjacent(current: Palette, dx: number) {
  const count = starterPalettes.length
  const index = starterPalettes.indexOf(current) + (dx < 0 ? 1 : -1)
  return starterPalettes[(index + count) % count]!
}

export function usePaletteSwipe(stage: RefObject<HTMLElement | null>, palette: Palette,
  select: (next: Palette, origin: Point) => void) {
  const commit = useEffectEvent(select)

  useEffect(() => {
    const root = stage.current!
    const sample = root.querySelector<HTMLElement>('.home-demo-sample')!
    const photos = root.querySelector<HTMLElement>('.front ul')!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let start: PointerEvent | undefined
    let last: PointerEvent | undefined
    let velocity = 0
    let width = 0
    let active = false

    function cancel() {
      const id = start?.pointerId
      start = last = undefined
      active = false
      window.removeEventListener('pointerdown', cancel, true)
      if (id !== undefined && root.hasPointerCapture(id)) root.releasePointerCapture(id)
      sample.removeAttribute('data-dragging')
      sample.style.transform = ''
    }

    function down(event: PointerEvent) {
      if (!event.isPrimary || event.pointerType === 'mouse' || innerWidth >= 1024) return
      if (!(event.target instanceof Element && event.target.matches('li img'))) return
      start = last = event
      width = photos.offsetWidth
      velocity = 0
      window.addEventListener('pointerdown', cancel, true)
    }

    function move(event: PointerEvent) {
      if (!start || !last || start.pointerId !== event.pointerId) return
      const dx = event.clientX - start.clientX
      const dy = event.clientY - start.clientY
      if (!active) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return
        if (Math.abs(dx) < 1.5 * Math.abs(dy)) return cancel()
        root.setPointerCapture(event.pointerId)
        active = true
        root.dispatchEvent(new Event('paletteswipe'))
        const frame = root.getBoundingClientRect()
        sample.style.left = start.clientX - frame.left + 'px'
        sample.style.top = start.clientY - frame.top + 'px'
        sample.dataset.dragging = ''
      }
      const dt = event.timeStamp - last.timeStamp
      if (dt > 0) velocity = (event.clientX - last.clientX) / dt
      last = event
      const next = adjacent(palette, dx)
      const travel = Math.min(Math.abs(dx), 60) + Math.max(0, Math.abs(dx) - 60) * .25
      sample.style.backgroundColor = next[1].primaryColor
      sample.style.transform = `translateX(${Math.sign(dx) * travel}px)`
    }

    function up(event: PointerEvent) {
      if (!start || !last || start.pointerId !== event.pointerId) return
      const dx = event.clientX - start.clientX
      const flick = event.timeStamp - last.timeStamp < 80 && velocity * Math.sign(dx) > .45
      const confirm = active && (Math.abs(dx) >= width * .18 || flick)
      const rect = sample.getBoundingClientRect()
      cancel()
      if (confirm) commit(adjacent(palette, dx), { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    }

    function lost(event: PointerEvent) {
      if (event.target === root && start?.pointerId === event.pointerId) cancel()
    }

    const events = new AbortController()
    const options = { passive: true, signal: events.signal }
    root.addEventListener('pointerdown', down, options)
    root.addEventListener('pointermove', move, options)
    root.addEventListener('pointerup', up, options)
    root.addEventListener('pointercancel', cancel, options)
    root.addEventListener('lostpointercapture', lost, options)
    reduced.addEventListener('change', cancel, options)
    window.addEventListener('resize', cancel, options)
    window.addEventListener('blur', cancel, options)
    return () => {
      events.abort()
      cancel()
    }
  }, [stage, palette])
}
