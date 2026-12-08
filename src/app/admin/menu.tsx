'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Store, Package, Tags, Palette, MessageCircle, ChartNoAxesColumn, UserRound, Settings } from 'lucide-react'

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
  return <>
    <nav aria-label="Painel" className="panel-desktop-nav">
      {links.map(([route,label,Icon])=><Link key={route} href={'/admin'+route}
        aria-current={path==='/admin'+route?'page':undefined}><Icon aria-hidden="true"/>{label}</Link>)}
    </nav>
    <nav aria-label="Navegação principal do painel" className="panel-mobile-nav">
      {mobileLinks.map(([route,label,Icon,related])=>{
        const href = '/admin'+route
        const current = path === href ? 'page' : related.some(item=>path==='/admin'+item) ? 'location' : undefined
        return <Link key={route} href={href} aria-current={current}><Icon aria-hidden="true"/>{label}</Link>
      })}
    </nav>
  </>
}
