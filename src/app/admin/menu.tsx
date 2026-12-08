'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { Store, Package, Tags, Palette, MessageCircle, ChartNoAxesColumn, UserRound, Settings, Menu as MenuIcon, X } from 'lucide-react'

const links = [
  ['', 'Minha loja', Store],['/produtos','Produtos',Package],['/categorias','Categorias',Tags],
  ['/aparencia','Aparência',Palette],['/whatsapp','WhatsApp',MessageCircle],
  ['/metricas','Métricas',ChartNoAxesColumn],['/perfil','Meu perfil',UserRound],
] as const

const mobileLinks = [
  ['', 'Minha loja', Store, ['/metricas']],
  ['/produtos', 'Produtos', Package, ['/categorias']],
  ['/aparencia', 'Aparência', Palette, []],
  ['/ajustes', 'Ajustes', Settings, ['/whatsapp','/perfil']],
] as const

export function Menu() {
  const path = usePathname()
  const [open,setOpen] = useState(false)
  const menuId = useId()
  const toggle = useRef<HTMLButtonElement>(null)

  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (!open || event.key !== 'Escape') return
    event.preventDefault()
    setOpen(false)
    toggle.current?.focus()
  }

  return <>
    <button ref={toggle} className="panel-menu-toggle" type="button" aria-label="Menu do painel"
      aria-expanded={open} aria-controls={menuId} onClick={()=>setOpen(!open)} onKeyDown={closeOnEscape}>
      {open ? <X aria-hidden="true"/> : <MenuIcon aria-hidden="true"/>}
    </button>
    <nav id={menuId} aria-label="Painel" className="panel-desktop-nav" data-open={open} onKeyDown={closeOnEscape}>
      {links.map(([route,label,Icon])=><Link key={route} href={'/admin'+route} onClick={()=>setOpen(false)}
        aria-current={path==='/admin'+route?'page':undefined}><Icon aria-hidden="true"/>{label}</Link>)}
      <Link className="panel-menu-settings" href="/admin/ajustes" onClick={()=>setOpen(false)}
        aria-current={path==='/admin/ajustes'?'page':undefined}><Settings aria-hidden="true"/>Ajustes</Link>
    </nav>
    <nav aria-label="Navegação principal do painel" className="panel-mobile-nav">
      {mobileLinks.map(([route,label,Icon,related])=>{
        const href = '/admin'+route
        const current = path === href ? 'page' : related.some(item=>path==='/admin'+item) ? 'location' : undefined
        return <Link key={route} href={href} aria-current={current} onClick={()=>setOpen(false)}><Icon aria-hidden="true"/>{label}</Link>
      })}
    </nav>
  </>
}
