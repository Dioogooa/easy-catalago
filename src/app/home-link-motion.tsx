'use client'

import { useEffect, useRef, type ReactNode } from 'react'

const visibleRatio = 0.65

export function HomeLinkMotion({ children }: { children: ReactNode }) {
  const example = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = example.current
    if (!element || typeof IntersectionObserver === 'undefined') return

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    if (!motion.matches) return

    const observer = new IntersectionObserver(entries => {
      const entry = entries.at(-1)
      if (!entry || entry.intersectionRatio < visibleRatio) return
      observer.disconnect()
      if (motion.matches) element.dataset.linkMotion = 'played'
    }, { threshold: visibleRatio, rootMargin: '-80px 0px 0px' })

    const stopMotion = () => {
      if (motion.matches) return
      observer.disconnect()
      delete element.dataset.linkMotion
    }

    observer.observe(element)
    motion.addEventListener('change', stopMotion)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', stopMotion)
    }
  }, [])

  return <div ref={example} className="home-link-example">{children}</div>
}
