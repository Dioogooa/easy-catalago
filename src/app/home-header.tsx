'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { desktopNavigation } from './home-links'

export function HomeHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null)
  const lastFocused = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const element = header.current
    if (!element) return

    const updateScrollState = () => {
      const scrolled = String(window.scrollY > 0)
      if (element.dataset.scrolled !== scrolled) element.dataset.scrolled = scrolled
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  useEffect(() => {
    const element = header.current
    if (!element) return
    const desktop = window.matchMedia(desktopNavigation)

    const transferFocus = () => {
      const focused = lastFocused.current
      if (!desktop.matches && focused?.closest('.home-desktop-nav')) {
        element.querySelector<HTMLButtonElement>('.home-menu-toggle')?.focus()
      }
      if (desktop.matches && focused?.closest('.home-mobile-menu')) {
        const links = element.querySelectorAll<HTMLAnchorElement>('.home-desktop-nav a')
        const target = Array.from(links).find(link => link.hash === focused.getAttribute('href')) ?? links[0]
        target?.focus()
      }
    }

    desktop.addEventListener('change', transferFocus)
    return () => desktop.removeEventListener('change', transferFocus)
  }, [])

  return <header ref={header} className="home-header" data-scrolled="false"
    onFocusCapture={event => { lastFocused.current = event.target }}
    onBlurCapture={event => {
      // Ao ocultar a navegação, o navegador pode retirar o foco antes de emitir a mudança de largura.
      if (event.relatedTarget) lastFocused.current = null
    }}>
    {children}
  </header>
}
