'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Store, Package, Tags, Palette, MessageCircle, ChartNoAxesColumn, UserRound, Menu as Bars, X } from 'lucide-react'

const links = [
  ['', 'Minha loja', Store],['/produtos','Produtos',Package],['/categorias','Categorias',Tags],
  ['/aparencia','Aparência',Palette],['/whatsapp','WhatsApp',MessageCircle],
  ['/metricas','Métricas',ChartNoAxesColumn],['/perfil','Meu perfil',UserRound],
] as const

export function Menu() {
  const path = usePathname()
  const [open,set] = useState(false)
  return <>
    <button className="toggle" aria-label="Menu" aria-expanded={open} onClick={()=>set(!open)}>{open?<X/>:<Bars/>}</button>
    <nav aria-label="Painel" className={open?'open':''}>
      {links.map(([route,label,Icon])=><Link key={route} href={'/admin'+route} onClick={()=>set(false)}
        aria-current={path==='/admin'+route?'page':undefined}><Icon/>{label}</Link>)}
    </nav>
  </>
}
