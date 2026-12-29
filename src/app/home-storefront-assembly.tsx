'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

const clamp = (value: number) => Math.max(0, Math.min(1, value))

function track(element: Element, start: number, end: number, from: Keyframe) {
  const animation = element.animate([from, {}], { duration: 1000, fill: 'both' })
  animation.pause()
  return {
    draw(progress: number) {
      const t = clamp((progress - start) / (end - start))
      animation.currentTime = 1000 * t * t * (3 - 2 * t)
    },
    dispose() {
      animation.cancel()
    },
  }
}

function assemble(root: HTMLElement) {
  const panel = root.querySelector('.home-demo-panel')!
  const grid = root.querySelector('.home-grid')!
  const preview = root.querySelector('.home-resource-storefront')!
  const stage = preview.querySelector('.home-demo-stage')!
  const windowFrame = preview.querySelector('.front')!
  const photos = windowFrame.querySelectorAll('li img')
  if (photos.length !== 2) return
  const shirt = photos.item(0)
  const bag = photos.item(1)
  const controls = root.querySelector('.home-demo-controls')!
  const header = root.closest('.home')!.querySelector<HTMLElement>('.home-header')!

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const phone = matchMedia('(max-width: 767px)')
  const column = matchMedia('(max-width: 1023px)')
  let tracks: ReturnType<typeof track>[] = []
  let headerHeight = 0
  let visible = false
  let settled = location.hash === '#recursos'
  let progress = 0
  let goal = 0
  let frame = 0
  let last = 0

  function draw() {
    stage.toggleAttribute('data-mounted', progress === 1)
    for (const effect of tracks) effect.draw(progress)
  }

  function target() {
    if (settled) return 1
    // A âncora fica fora das transformações, inclusive no layout de uma coluna.
    const anchor = column.matches ? preview : grid
    const height = Math.max(1, innerHeight - headerHeight)
    return clamp((headerHeight + height * .9 - anchor.getBoundingClientRect().top) / (height * .72))
  }

  function sync() {
    cancelAnimationFrame(frame)
    frame = 0
    progress = goal = target()
    draw()
  }

  function tick(now: number) {
    progress += (goal - progress) * (1 - Math.exp(-Math.max(0, now - last) / 80))
    if (Math.abs(goal - progress) < .00035) progress = goal
    last = now
    draw()
    frame = progress === goal ? 0 : requestAnimationFrame(tick)
  }

  function scroll() {
    if (!visible || settled || !tracks.length) return
    goal = target()
    if (frame || goal === progress) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function clear() {
    cancelAnimationFrame(frame)
    frame = 0
    tracks.forEach(effect => effect.dispose())
    tracks = []
  }

  function refresh() {
    clear()
    if (reduced.matches) {
      stage.removeAttribute('data-mounted')
      return
    }
    headerHeight = header.offsetHeight
    const pick = (desktop: number, tablet: number, mobile: number) =>
      phone.matches ? mobile : column.matches ? tablet : desktop

    // O destino é a própria célula. A imagem mantém o recorte e a legenda
    // só aparece depois do encaixe, sem duplicar o produto na árvore acessível.
    tracks = [
      track(panel, 0, .54, { transform: 'translateY(35%)' }),
      track(windowFrame, .08, .74, {
        transform: `translateY(${pick(180, 124, 92)}px) rotate(3deg) scale(.9)`,
      }),
      track(shirt, .16, .80, {
        transform: `translate(${pick(-150, -96, -44)}px, ${pick(95, 70, 54)}px) rotate(-9deg) scale(1.22)`,
      }),
      track(bag, .29, .92, {
        transform: `translate(${pick(148, 92, 42)}px, ${pick(142, 98, 72)}px) rotate(12deg) scale(1.18)`,
      }),
      track(shirt.nextElementSibling!, .80, .90, { opacity: 0 }),
      track(bag.nextElementSibling!, .92, 1, { opacity: 0 }),
    ]
    sync()
  }

  function settle() {
    settled = true
    sync()
  }

  function anchor() {
    if (location.hash === '#recursos') settle()
    else sync()
  }

  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry) return
    if (visible && !entry.isIntersecting) settled = false
    visible = entry.isIntersecting
    sync()
  })
  const resize = new ResizeObserver(refresh)
  refresh()
  visibility.observe(root)
  resize.observe(root)
  resize.observe(windowFrame)
  resize.observe(header)
  reduced.addEventListener('change', refresh)
  window.addEventListener('resize', refresh)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('hashchange', anchor)
  window.addEventListener('pageshow', sync)
  document.addEventListener('visibilitychange', sync)
  stage.addEventListener('paletteswipe', settle)
  root.addEventListener('focusin', settle)
  controls.addEventListener('change', settle, true)
  controls.addEventListener('click', settle, true)
  return () => {
    visibility.disconnect()
    resize.disconnect()
    reduced.removeEventListener('change', refresh)
    window.removeEventListener('resize', refresh)
    window.removeEventListener('scroll', scroll)
    window.removeEventListener('hashchange', anchor)
    window.removeEventListener('pageshow', sync)
    document.removeEventListener('visibilitychange', sync)
    stage.removeEventListener('paletteswipe', settle)
    root.removeEventListener('focusin', settle)
    controls.removeEventListener('change', settle, true)
    controls.removeEventListener('click', settle, true)
    clear()
  }
}

export function StorefrontAssembly({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => assemble(root.current!), [])

  return <article className="home-resource-brand" ref={root}>
    <div className="home-demo-panel" aria-hidden="true"/>
    {children}
  </article>
}
