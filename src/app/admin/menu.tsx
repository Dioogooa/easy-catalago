'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Store, Package, Tags, Palette, MessageCircle, ChartNoAxesColumn, UserRound, Settings, Menu as MenuIcon, X } from 'lucide-react'
import { SectionLinkStatus } from './section-link-status'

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

function changesInventorySection(path: string, href: string) {
  return (path === '/admin/produtos' && href === '/admin/categorias') ||
    (path === '/admin/categorias' && href === '/admin/produtos')
}

export function Menu() {
  const path = usePathname()
  const [menu,setMenu] = useState({ path, open:false })
  if (menu.path !== path) setMenu({ path, open:false })
  const open = menu.path === path && menu.open
  const menuId = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const menuNav = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!open && menuNav.current?.contains(document.activeElement) && toggle.current?.getClientRects().length) {
      toggle.current.focus({ preventScroll:true })
    }
  }, [open])

  function setOpen(open: boolean) {
    setMenu({ path, open })
  }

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
    <nav ref={menuNav} id={menuId} aria-label="Painel" className="panel-desktop-nav" data-open={open} onKeyDown={closeOnEscape}>
      {links.map(([route,label,Icon])=>{
        const href = '/admin'+route
        const showStatus = changesInventorySection(path, href)
        return <Link key={route} href={href} className={showStatus?'relative':undefined}
          aria-label={showStatus?label:undefined} aria-current={path===href?'page':undefined}
          onClick={showStatus?undefined:()=>setOpen(false)}>
          <Icon aria-hidden="true"/>{label}{showStatus && <SectionLinkStatus/>}
        </Link>
      })}
      <Link className="panel-menu-settings" href="/admin/ajustes" onClick={()=>setOpen(false)}
        aria-current={path==='/admin/ajustes'?'page':undefined}><Settings aria-hidden="true"/>Ajustes</Link>
    </nav>
    <nav aria-label="Navegação principal do painel" className="panel-mobile-nav">
      {mobileLinks.map(([route,label,Icon,related])=>{
        const href = '/admin'+route
        const current = path === href ? 'page' : related.some(item=>path==='/admin'+item) ? 'location' : undefined
        const showStatus = changesInventorySection(path, href)
        return <Link key={route} href={href} className={showStatus?'relative':undefined}
          aria-label={showStatus?label:undefined} aria-current={current} onClick={()=>setOpen(false)}>
          <Icon aria-hidden="true"/>{label}{showStatus && <SectionLinkStatus/>}
        </Link>
      })}
    </nav>
  </>
}
