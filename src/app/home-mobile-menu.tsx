'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { desktopNavigation, HomeLinks } from './home-links'

export function HomeMobileMenu() {
  const [open,setOpen] = useState(false)
  const menuId = useId()
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia(desktopNavigation)
    const close = () => setOpen(false)

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
      toggle.current?.focus()
    }
    desktop.addEventListener('change', close)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      desktop.removeEventListener('change', close)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  function navigate(id: string) {
    setOpen(false)
    requestAnimationFrame(()=>{
      document.getElementById(id)?.querySelector('h2')?.focus({preventScroll:true})
    })
  }

  return <div className="home-mobile-menu" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
  }}>
    <button ref={toggle} type="button" className="home-menu-toggle" aria-label="Menu da página inicial"
      aria-controls={menuId} aria-expanded={open} onClick={()=>setOpen(!open)}>
      {open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
    </button>
    <nav id={menuId} className="home-mobile-nav" aria-label="Seções da página inicial" hidden={!open}>
      <HomeLinks onNavigate={navigate}/>
    </nav>
  </div>
}
