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

    const root = element.parentElement
    const observer = new ResizeObserver(() => {
      root?.style.setProperty('--home-offset', element.offsetHeight + 'px')
    })
    observer.observe(element)

    function focusDestination() {
      const section = document.getElementById(window.location.hash.slice(1))
      if (section?.matches('.home main > section')) {
        section.querySelector('h2')?.focus({preventScroll:true})
      }
    }
    window.addEventListener('hashchange',focusDestination)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      window.removeEventListener('hashchange',focusDestination)
      observer.disconnect()
      root?.style.removeProperty('--home-offset')
      window.removeEventListener('scroll', update)
    }
  }, [])

  return <header ref={header} className="home-header" data-scrolled="false">{children}</header>
}
