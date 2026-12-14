'use client'

import { useEffect, useRef, type ReactNode } from 'react'

export function HomeHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null)

  useEffect(()=>{
    const element = header.current
    if (!element) return

    const update = () => {
      const scrolled = String(window.scrollY > 0)
      if (element.dataset.scrolled !== scrolled) element.dataset.scrolled = scrolled
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    return ()=>window.removeEventListener('scroll', update)
  }, [])

  return <header ref={header} className="home-header" data-scrolled="false">{children}</header>
}
