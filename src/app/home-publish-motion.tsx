'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import styles from './home-publish-steps.module.css'

const easing = 'cubic-bezier(.22, 1, .36, 1)'

export function PublishMotion({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null)

  useEffect(() => {
    const root = section.current!
    const photo = root.querySelector<HTMLElement>('.' + styles.photo)!
    const frame = root.querySelector<HTMLElement>('.' + styles.frame)!
    const intro = root.querySelector<HTMLElement>('.' + styles.intro)!
    const example = root.querySelector<HTMLElement>('.' + styles.example)!
    const list = root.querySelector('ol')!
    const steps = Array.from(list.children)
    const mobile = matchMedia('(max-width: 767px)')
    const tablet = matchMedia('(max-width: 1023px)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const played = new Set<Element>()
    const active = new Map<Element, Animation>()
    let returning = false

    function enter(element: Element, from: Keyframe, duration: number, delay = 0) {
      if (played.has(element)) return
      played.add(element)
      const animation = element.animate([from, {}], { duration, delay, easing, fill: 'backwards' })
      active.set(element, animation)
      animation.onfinish = () => active.delete(element)
    }

    function revealPhoto() {
      const x = mobile.matches ? 0 : tablet.matches ? -60 : -96
      const y = mobile.matches ? 54 : tablet.matches ? 24 : 28
      if (returning) {
        enter(frame, { transform: 'translateY(-24px) scale(1.06)' }, 480)
      } else {
        enter(frame, { transform: `translate(${x}px,${y}px) scale(1.16)`, opacity: .55 }, 820)
      }
    }

    function revealText() {
      const x = mobile.matches ? 0 : tablet.matches ? 42 : 64
      enter(intro, { transform: `translate(${x}px,24px)`, opacity: .45 }, 620, 80)
      enter(example, { transform: 'translateY(32px) scale(.94)', filter: 'blur(3px)' }, 520, 190)
    }

    function revealStep(step: Element, index: number) {
      const y = [42, 32, 22][index]
      const delay = mobile.matches ? 0 : [0, 105, 175][index]
      enter(step, { transform: `translateY(${y}px)`, opacity: .4 }, 510 - index * 35, delay)
    }

    const visibility = new IntersectionObserver(entries => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < .12 || reduced.matches) continue
        if (target === photo) revealPhoto()
        if (target === intro) revealText()
        if (target === list) steps.forEach(revealStep)
        if (mobile.matches && steps.includes(target)) revealStep(target, steps.indexOf(target))
      }
    }, { threshold: .12 })

    // Uma inversão curta mantém o quadro. Só a foto pode entrar de novo.
    const exit = new IntersectionObserver(([entry]) => {
      if (!entry || entry.isIntersecting) return
      returning = entry.boundingClientRect.bottom < 0
      played.delete(frame)
      active.get(frame)?.cancel()
      active.delete(frame)
    }, { rootMargin: '160px 0px' })

    function observeSteps() {
      visibility.unobserve(list)
      steps.forEach(step => visibility.unobserve(step))
      if (mobile.matches) steps.forEach(step => visibility.observe(step))
      else visibility.observe(list)
    }

    function settle() {
      // Um salto direto deve mostrar o conteúdo completo no primeiro quadro.
      active.forEach(animation => animation.cancel())
      active.clear()
      for (const element of [frame, intro, example, ...steps]) played.add(element)
    }

    function anchor() {
      if (location.hash === '#como-funciona') settle()
    }

    function preference() {
      if (reduced.matches) settle()
    }

    function onVisibilityChange() {
      if (document.hidden && active.size) settle()
    }

    anchor()
    preference()
    visibility.observe(photo)
    visibility.observe(intro)
    observeSteps()
    exit.observe(photo)
    mobile.addEventListener('change', observeSteps)
    reduced.addEventListener('change', preference)
    document.addEventListener('visibilitychange', onVisibilityChange)
    root.addEventListener('focusin', settle)
    window.addEventListener('hashchange', anchor)
    return () => {
      visibility.disconnect()
      exit.disconnect()
      active.forEach(animation => animation.cancel())
      mobile.removeEventListener('change', observeSteps)
      reduced.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      root.removeEventListener('focusin', settle)
      window.removeEventListener('hashchange', anchor)
    }
  }, [])

  return <section ref={section} id="como-funciona" className={styles.section} aria-labelledby="home-steps-title">
    {children}
  </section>
}
