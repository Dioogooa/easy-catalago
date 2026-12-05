'use client'

import { ProductPhoto } from './product-photo'
import { ArrowUpRight, UserRound } from 'lucide-react'
import { BrandIcon } from './brand'
import Image from 'next/image'
import { useState } from 'react'
import type { Category, Contact, Piece, Theme } from '@/lib/catalog'
import { currency, orderItem, preview } from '@/lib/whatsapp'
import './shopfront.css'

export function Shopfront({name,theme,pieces,categories,contact,controls,mini=false}:{
  name:string;theme:Theme;pieces:Piece[];categories:Category[];contact:Contact;mini?:boolean;controls?:(piece:Piece)=>React.ReactNode
}) {
  const [filter,set] = useState('')
  const Content = mini ? 'div' : 'main'
  const Heading = mini?'h3':'h1'
  const d = theme.design
  return <div id="inicio" className="front" data-cards={d.cards} data-filters={d.filters} style={{
    '--title':d.titleSize/16+'rem','--base':theme.backgroundColor,'--card':theme.primaryColor,background:theme.backgroundColor,color:theme.textColor,'--tone':theme.primaryColor} as React.CSSProperties}>
    <ShopHeader theme={theme} name={name}/>
    <Content>
      <div className="showcase" data-align={d.align}>
      {theme.banner && <Image unoptimized src={theme.banner} className="banner" alt="" width={1200} height={400}/>}
      <div className="intro"><div className="identity" style={{textAlign:d.align}}>
        <div>{theme.heroTitle && <b>{name}</b>}<Heading>{theme.heroTitle||name}</Heading></div>
      </div>
      {theme.heroDescription && <p style={{textAlign:d.align,fontSize:d.bodySize/16+'rem',color:theme.textColor}}>{theme.heroDescription}</p>}
      </div></div>
      <div className="front-inner">
      {!!categories.length && <nav aria-label="Filtrar produtos">{[{id:'',name:'Todos'},...categories].map(c=>
        <button type="button" key={c.id} aria-pressed={filter===c.id} onClick={()=>set(c.id)}>{c.name}</button>
      )}</nav>}
      <ul className={theme.layout==='LIST'?'list':''}>
        {pieces.filter(p=>!filter||p.categoryId===filter).map(p=><li key={p.id} style={{'--paper-color':theme.backgroundColor} as React.CSSProperties}>
          {mini ? <Image unoptimized alt={p.name??p.reference} src={p.image!} width={480} height={480}/> :
            <ProductPhoto piece={p}>{controls?.(p)}</ProductPhoto>}
          <div><span>Ref. {p.reference}</span>
            {p.name && <b>{p.name}</b>}
            {p.description && <div>{p.description}</div>}
            <b className="value">{p.price===null?'Preço a consultar':currency(Number(p.price))}</b>
            {controls?.(p)}
            {!mini && <details><summary>Prévia do pedido</summary>{preview(contact,orderItem(p))}</details>}
          </div>
        </li>)}
      </ul>
      {!pieces.some(p=>!filter||p.categoryId===filter) && <div>Nenhum produto para mostrar.</div>}
      </div>
      <footer>
        <span>© {name}</span>
        {!theme.pro && <a href={theme.platform}>
          <BrandIcon/>
          <span>Feito com <b>Easy Catálogo</b></span>
          <ArrowUpRight aria-hidden="true"/>
        </a>}
      </footer>
    </Content>
  </div>
}

function ShopHeader({theme,name}:{theme:Theme;name:string}) {
  return (
      <header className={'mast '+theme.design.logoAlign}>
        <a href="#inicio" className="shop-logo" aria-label={"Início do catálogo de "+name}>
          {theme.logo ? <Image unoptimized src={theme.logo} alt={name} width={120} height={62}/> : <b>{Array.from(name)[0]}</b>}
        </a>
        <a href={theme.platform+'/login'} aria-label="Entrar como lojista"><UserRound aria-hidden="true"/>Entrar</a>
      </header>
  )
}
