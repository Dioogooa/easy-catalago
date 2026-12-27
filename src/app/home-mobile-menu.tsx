'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { HomeLinks } from './home-links'

export function HomeMobileMenu() {
  const [open,setOpen] = useState(false)
  const menuId = useId()
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(()=>{
    if (!open) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      toggle.current?.focus()
    }
    const desktop = window.matchMedia('(min-width: 1024px)')
    function closeOnResize() {
      if (!desktop.matches) return
      const header = toggle.current?.closest('header')
      const hash = document.activeElement?.closest('a')?.hash ?? '#exemplo'
      const links = header?.querySelectorAll<HTMLAnchorElement>('.home-desktop-nav a')
      links?.forEach(link => {
        if (link.hash === hash) link.focus({preventScroll:true})
      })
      setOpen(false)
    }
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !toggle.current?.parentElement?.contains(event.target)) setOpen(false)
    }
    function closeOnHistory() {
      setOpen(false)
    }
    window.addEventListener('keydown',closeOnEscape)
    window.addEventListener('pointerdown',closeOutside)
    window.addEventListener('popstate',closeOnHistory)
    desktop.addEventListener('change',closeOnResize)
    return () => {
      window.removeEventListener('keydown',closeOnEscape)
      window.removeEventListener('pointerdown',closeOutside)
      window.removeEventListener('popstate',closeOnHistory)
      desktop.removeEventListener('change',closeOnResize)
    }
  },[open])

  function navigate(id: string) {
    setOpen(false)
    requestAnimationFrame(()=>{
      document.getElementById(id)?.querySelector('h2')?.focus({preventScroll:true})
    })
  }

  return <div className="home-mobile-menu" onBlur={event=>{
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }}>
    <button ref={toggle} type="button" className="home-menu-toggle" aria-label="Menu da página inicial"
      aria-controls={menuId} aria-expanded={open} onClick={()=>setOpen(!open)}>
      {open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
    </button>
    <nav id={menuId} className="home-mobile-nav" aria-label="Seções da página inicial" hidden={!open} inert={!open}>
      <HomeLinks onNavigate={navigate}/>
    </nav>
  </div>
}
