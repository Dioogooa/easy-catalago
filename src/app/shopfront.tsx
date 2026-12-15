'use client'

import { ProductPhoto } from './product-photo'
import { ArrowUpRight, UserRound, Search, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import { BrandIcon } from './brand'
import Image from 'next/image'
import { useState, useEffect, useRef } from 'react'
import type { Category, Contact, Piece, Theme } from '@/lib/catalog'
import { contrast } from '@/lib/catalog'
import { heroNameSize } from '@/lib/design'
import { currency, orderItem, preview } from '@/lib/whatsapp'
import './shopfront.css'

export function Shopfront({name,theme,pieces,categories,contact,controls,contactAction,onReviewOrder,mini=false,staticPreview=false,previewImageSizes}:{
  name:string;theme:Theme;pieces:Piece[];categories:Category[];contact:Contact;mini?:boolean;controls?:(piece:Piece,inGallery?:boolean)=>React.ReactNode
  contactAction?:React.ReactNode
  onReviewOrder?:(trigger: HTMLButtonElement)=>void
  staticPreview?:boolean
  previewImageSizes?:string
}) {
  const [filter,set] = useState('')
  const [query, search] = useState('')
  const normalize = (text:string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const term = normalize(query.trim())
  const results = pieces.filter(piece => (!filter || piece.categoryId === filter) &&
    (!term || normalize([piece.name, '#'+piece.reference, piece.description].join(' ')).includes(term)))
  const embedded = mini || staticPreview
  const Content = embedded ? 'div' : 'main'
  const Heading = staticPreview?'h4':mini?'h3':'h1'
  const d = theme.design
  const withImage = Boolean(theme.banner)
  const heroAlign = withImage || staticPreview ? d.align : 'center'
  const heroBackground = d.heroBackground ?? theme.primaryColor
  const heroInk = contrast(heroBackground, '#ffffff') >= 4.5 ? '#ffffff' : '#000000'
  const heroTitle = withImage ? theme.heroTitle.trim() : ''
  const nameStyle = {fontSize:heroNameSize(d,!!heroTitle)/16+'rem'}
  const heroContact = !staticPreview && (contactAction ?? (mini && !withImage &&
    <span className="contact-button"><FaWhatsapp aria-hidden="true"/> Falar com a loja</span>))
  return <div id={staticPreview ? undefined : 'inicio'} className="front" data-cards={d.cards} data-filters={d.filters} style={{
    '--title':d.titleSize/16+'rem','--base':theme.backgroundColor,'--card':theme.primaryColor,background:theme.backgroundColor,color:theme.textColor,'--tone':theme.primaryColor} as React.CSSProperties}>
    {!staticPreview && <ShopHeader theme={theme} name={name}/>}
    <Content>
      <div className={withImage ? 'showcase' : 'showcase hero-surface'} data-align={heroAlign}
        style={withImage ? undefined : {'--hero-background':heroBackground,'--hero-ink':heroInk} as React.CSSProperties}>
        {theme.banner && <Image unoptimized src={theme.banner} className="banner" alt="" width={1200} height={400}/>}
        <div className="intro" style={{textAlign:heroAlign}}>
          {!withImage && <div className="hero-mark" aria-hidden="true">
            {theme.logo ? <Image unoptimized src={theme.logo} alt="" width={76} height={76}/> :
              Array.from(name.trim())[0]?.toLocaleUpperCase('pt-BR')}
          </div>}
          <div className="identity"><div>
            {heroTitle ? <><b style={nameStyle}>{name}</b><Heading>{heroTitle}</Heading></> :
              <Heading style={nameStyle}>{name}</Heading>}
          </div></div>
          {theme.heroDescription && <p style={{fontSize:d.bodySize/16+'rem'}}>{theme.heroDescription}</p>}
          {heroContact && <div className="intro-contact">{heroContact}</div>}
        </div>
      </div>
      <div className="front-inner">
      {!staticPreview && <Filters categories={categories} selected={filter} select={set} query={query} search={search}/>}
      <ul className={theme.layout==='LIST'?'list':''}>
        {results.map(p=><li key={p.id} style={{'--paper-color':theme.backgroundColor} as React.CSSProperties}>
          {embedded ? <Image unoptimized={!previewImageSizes} sizes={previewImageSizes} alt={p.name??p.reference} src={p.image!} width={480} height={480}/> :
            <ProductPhoto piece={p} onReviewOrder={onReviewOrder}>{controls?.(p,true)}</ProductPhoto>}
          <div>{p.name ? <b>{p.name}</b> : <span>Ref. {p.reference}</span>}
            {p.description && <div>{p.description}</div>}
            <b className="value">{p.price===null?'Preço a consultar':currency(Number(p.price))}</b>
            {!staticPreview && controls?.(p)}
            {!embedded && <details><summary>Prévia do pedido</summary>{preview(contact,orderItem(p))}</details>}
          </div>
        </li>)}
      </ul>
      {!results.length && <div role="status">Nenhum produto para mostrar.</div>}
      </div>
    </Content>
    {!staticPreview && <ShopFooter name={name} theme={theme}/>}
  </div>
}

function ShopHeader({theme,name}:{theme:Theme;name:string}) {
  return (
      <header className={'mast '+theme.design.logoAlign} data-logo-size={theme.design.logoSize}>
        <a href="#inicio" className="shop-logo" aria-label={"Início do catálogo de "+name}>
          {theme.logo ? <Image unoptimized src={theme.logo} alt={name} width={120} height={62}/> : <b>{Array.from(name)[0]}</b>}
        </a>
        <a href={theme.platform+'/login'} aria-label="Entrar como lojista"><UserRound aria-hidden="true"/>Entrar</a>
      </header>
  )
}

function Filters({ categories, selected, select, query, search }: {
  categories: Category[]; selected: string; select: (id:string)=>void
  query: string; search: (text:string)=>void
}) {
  const rail = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [expanded, expand] = useState(false)
  const [edges, update] = useState(0)
  useEffect(() => {
    const row = rail.current!
    const measure = () => update((row.scrollLeft > 1 ? 1 : 0) +
      (row.scrollLeft + row.clientWidth < row.scrollWidth - 1 ? 2 : 0))
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    row.addEventListener('scroll', measure)
    return () => { observer.disconnect(); row.removeEventListener('scroll', measure) }
  }, [categories])
  function move(direction:number) {
    const row = rail.current!
    row.scrollBy({ left: direction * row.clientWidth * .8 })
  }
  return <nav id="produtos" aria-label="Filtrar produtos">
    <button type="button" aria-label={expanded?'Fechar busca':'Buscar produtos'} aria-expanded={expanded}
      onClick={() => {
        expand(!expanded)
        if (expanded) search('')
        else requestAnimationFrame(()=>input.current?.focus())
      }}>{expanded?<X/>:<Search/>}</button>
    {expanded && <input ref={input} type="search" aria-label="Buscar produtos" placeholder="Nome ou referência…"
      value={query} onChange={event=>search(event.target.value)}/>}
    {!!(edges & 1) && <button type="button" aria-label="Categorias anteriores" onClick={()=>move(-1)}><ChevronLeft/></button>}
    <div className="chips" ref={rail}>
      {[{id:'',name:'Todos'},...categories].map(category=>
        <button type="button" key={category.id} aria-pressed={selected===category.id}
          onClick={()=>select(category.id)}>{category.name}</button>)}
    </div>
    {!!(edges & 2) && <button type="button" aria-label="Mais categorias" onClick={()=>move(1)}><ChevronRight/></button>}
  </nav>
}

function ShopFooter({name,theme}:{name:string;theme:Theme}) {
  return (
      <footer>
        <div className="foot-links">
          <strong>{name}</strong>
          <a href="#produtos">Produtos</a>
          <a href="#inicio">Voltar ao início ↑</a>
        </div>
        <span>© {name}</span>
        {!theme.pro && <a href={theme.platform}>
          <BrandIcon/>
          <span>Feito com <b>Easy Catálogo</b></span>
          <ArrowUpRight aria-hidden="true"/>
        </a>}
      </footer>
  )
}
