'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'
import styles from './home-opening.module.css'

// Também cobre a volta pelo App Router quando a página é remontada.
let visited = false

export function HomeOpening({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null)
  const started = useRef(false)

  useLayoutEffect(() => {
    const section = root.current!
    const figure = section.querySelector('figure')!
    const shirt = section.querySelector<HTMLElement>('.'+styles.shirt)!
    const bag = section.querySelector<HTMLElement>('.'+styles.bag)!
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const restored = (visited && !started.current) || navigation?.type === 'back_forward'
    visited = started.current = true

    // O CSS controla translate na chegada. A oscilação e o ponteiro
    // compartilham transform, sempre partindo da posição exibida.
    let effects: Animation[] = []
    let frame = 0
    function clear() {
      cancelAnimationFrame(frame)
      frame = 0
      effects.forEach(effect => effect.cancel())
      effects = []
    }

    function rest() {
      window.removeEventListener('scroll',interrupt)
      clear()
      section.dataset.rest = ''
    }

    function move(x: number, y: number, returning = false) {
      const from = [getComputedStyle(shirt).transform, getComputedStyle(bag).transform]
      clear()
      const options: KeyframeAnimationOptions = returning
        ? { duration: 220, easing: 'cubic-bezier(.2,.7,.2,1)' }
        // Aproximação de 1 − exp(−t/85ms), amostrada a cada meio intervalo.
        : { duration: 425, easing: 'linear(0,.393,.632,.777,.865,.918,.95,.97,.982,.989,1)', fill:'forwards' }
      effects = [shirt,bag].map((element,i) => {
        const dx = x * (i ? -18 : 12)
        const dy = y * (i ? -8 : 8)
        const angle = x * (i ? -2 : 2)
        return element.animate([
          {transform:from[i]},
          {transform:`translate(${dx}px,${dy}px) rotate(${angle}deg)`},
        ],options)
      })
    }

    function leave() {
      if (frame || effects.some(effect => effect.playState !== 'finished' || effect.effect?.getTiming().fill === 'forwards')) {
        move(0,0,true)
      }
    }

    function follow(event: PointerEvent) {
      if (!motion.matches || !fine.matches || event.pointerType === 'touch' || window.scrollY > 0) return
      window.addEventListener('scroll',interrupt,{passive:true})
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(()=>{
        const box = figure.getBoundingClientRect()
        const x = (event.clientX-box.left)/box.width*2-1
        const y = (event.clientY-box.top)/box.height*2-1
        move(x,y)
      })
    }

    function interrupt() {
      window.removeEventListener('scroll',interrupt)
      if (window.scrollY >= section.offsetHeight) return rest()
      // Acelerar o restante preserva o quadro corrente, inclusive durante os atrasos.
      for (const animation of section.getAnimations({subtree:true})) {
        if (!(animation instanceof CSSAnimation) || !animation.effect) continue
        const remaining = Number(animation.effect.getComputedTiming().endTime) - Number(animation.currentTime)
        if (remaining > 150) animation.updatePlaybackRate(remaining / 150)
      }
      leave()
    }

    if (restored || window.scrollY || location.hash || document.hidden || !motion.matches) {
      rest()
    } else {
      const arrival = bag.getAnimations()[0]
      const elapsed = Number(arrival?.currentTime ?? 1100)
      const delay = Math.max(0,1100-elapsed) + 280
      const options = { duration:3600, delay }
      effects = [shirt,bag].map((element,i) => {
        const shift = i ? 'var(--drift)' : 'var(--counter)'
        const tilt = i ? '1deg' : '0deg'
        return element.animate([
          {transform:'none',easing:'ease-in-out'},
          {transform:`translateY(${shift}) rotate(${tilt})`,easing:'ease-in-out'},
          {transform:'none'},
        ],options)
      })
      window.addEventListener('scroll',interrupt,{passive:true})
    }

    figure.addEventListener('pointermove',follow)
    figure.addEventListener('pointerleave',leave)
    figure.addEventListener('pointercancel',leave)
    motion.addEventListener('change',rest)
    document.addEventListener('visibilitychange',rest)
    window.addEventListener('pagehide',rest)
    window.addEventListener('hashchange',rest)
    return () => {
      clear()
      window.removeEventListener('scroll',interrupt)
      figure.removeEventListener('pointermove',follow)
      figure.removeEventListener('pointerleave',leave)
      figure.removeEventListener('pointercancel',leave)
      motion.removeEventListener('change',rest)
      document.removeEventListener('visibilitychange',rest)
      window.removeEventListener('pagehide',rest)
      window.removeEventListener('hashchange',rest)
    }
  },[])

  return <section ref={root} className={styles.opening} aria-labelledby="home-title">
    <div className={styles.coral} aria-hidden="true"/>
    {children}
  </section>
}
