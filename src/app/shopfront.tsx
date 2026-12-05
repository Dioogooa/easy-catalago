'use client'

import { ProductPhoto } from './product-photo'
import Image from 'next/image'
import { useState } from 'react'
import type { Category, Contact, Piece, Theme } from '@/lib/catalog'
import { currency, orderItem, preview } from '@/lib/whatsapp'
import './shopfront.css'

export function Shopfront({name,theme,pieces,categories,contact,controls,mini=false}:{
  name:string;theme:Theme;pieces:Piece[];categories:Category[];contact:Contact;mini?:boolean;controls?:(piece:Piece)=>React.ReactNode
}) {
  const [filter,set] = useState('')
  const Heading = mini?'h3':'h1'
  return <div className="front" style={{background:theme.backgroundColor,color:theme.textColor,'--tone':theme.primaryColor} as React.CSSProperties}>
    <div className="front-inner">
      {theme.banner && <Image unoptimized src={theme.banner} className="banner" alt="" width={1200} height={400}/>}
      <div className="identity">
        {theme.logo && <Image unoptimized src={theme.logo} alt="" width={64} height={64}/>}
        <div>{theme.heroTitle && <b>{name}</b>}<Heading>{theme.heroTitle||name}</Heading></div>
      </div>
      {theme.heroDescription && <div>{theme.heroDescription}</div>}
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
  </div>
}
