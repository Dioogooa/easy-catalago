'use client'

import { useId, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { HomeLinks } from './home-links'

export function HomeMobileMenu() {
  const [open,setOpen] = useState(false)
  const menuId = useId()

  return <div className="home-mobile-menu">
    <button type="button" className="home-menu-toggle" aria-label="Menu da página inicial"
      aria-controls={menuId} aria-expanded={open} onClick={()=>setOpen(!open)}>
      {open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}
    </button>
    <nav id={menuId} className="home-mobile-nav" aria-label="Seções da página inicial" hidden={!open}>
      <HomeLinks/>
    </nav>
  </div>
}
