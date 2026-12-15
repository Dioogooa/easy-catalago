'use client'

import Image from 'next/image'
import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, ImageOff, ListOrdered, Pencil, Plus, Tags, Trash2, Unlink } from 'lucide-react'
import { normalizeSearch, type Category, type Piece } from '@/lib/catalog'
import { useTask } from './controls'
import { InventoryOrder } from './inventory-order'
import { category, organize, renameCategory, saveProductOrder, updateSelectedProducts } from './manage'
import { usePanelEntry } from './panel-entry'

export function Categories({items,productCounts,pieces}: {items:Category[];productCounts:Record<string,number>;pieces:Piece[]}) {
  const [editing,setEditing] = useState<string>()
  const [categoryName,setCategoryName] = useState('')
  const [newCategoryName,setNewCategoryName] = useState('')
  const [productQuery,setProductQuery] = useState('')
  const [selectedProduct,setSelectedProduct] = useState('')
  const [ordering,setOrdering] = useState(false)
  const [noticeAt,setNoticeAt] = useState('create')
  const {busy,run,notice,clearNotice} = useTask()
  const current = items.find(item=>item.id===editing)
  const panel = usePanelEntry(current ? ordering ? 'order' : 'editor' : 'list')
  const pendingFocus = useRef<'heading'|'order-trigger'>(undefined)

  useLayoutEffect(()=>{
    if (busy || !pendingFocus.current) return
    const trigger = pendingFocus.current==='order-trigger'
      ? panel.current?.querySelector<HTMLButtonElement>('#category-order') : undefined
    pendingFocus.current = undefined
    if (trigger && !trigger.disabled) trigger.focus()
    else panel.current?.querySelector<HTMLElement>('#categories-heading')?.focus()
  },[busy,editing,ordering,panel])

  function open(key?: string) {
    clearNotice()
    setProductQuery('')
    setSelectedProduct('')
    setOrdering(false)
    setEditing(key)
    setCategoryName(items.find(item=>item.id===key)?.name ?? '')
    pendingFocus.current = 'heading'
  }

  if (current) {
    const members = pieces.filter(piece=>piece.categoryId===current.id)
    const candidates = pieces.filter(piece=>piece.categoryId!==current.id)
    const term = normalizeSearch(productQuery.trim())
    const matchingCandidates = candidates.filter(piece=>
      normalizeSearch(piece.name ?? '').includes(term) || normalizeSearch(piece.reference).includes(term)
    )
    const finishOrder = ()=>{
      pendingFocus.current = 'order-trigger'
      setOrdering(false)
    }

    if (ordering) return <main ref={panel}>
      <h1 id="categories-heading" tabIndex={-1}>Organizar produtos da categoria</h1>
      <InventoryOrder pieces={members} busy={busy} category notice={notice} cancel={()=>{clearNotice();finishOrder()}}
        save={(previous,ordered)=>run(()=>saveProductOrder(previous,ordered,current.id),finishOrder)}/>
    </main>

    return <main ref={panel}>
      <button type="button" className="category-back" disabled={busy} onClick={()=>open()}><ArrowLeft aria-hidden="true"/> Voltar para categorias</button>
      <h1 id="categories-heading" tabIndex={-1}>Editar categoria</h1>
      <section>
        <form onSubmit={event=>{
          event.preventDefault()
          const name = new FormData(event.currentTarget).get('name')
          setNoticeAt('rename')
          run(()=>renameCategory(current.id,name))
        }}>
          <label>Nome da categoria<input name="name" value={categoryName} required maxLength={120}
            onChange={event=>setCategoryName(event.currentTarget.value)}/></label>
          <button className="primary" disabled={busy}>Salvar categoria</button>
        </form>
        {noticeAt==='rename' && notice}
      </section>
      <section aria-labelledby="category-products">
        <div className="heading">
          <h2 id="category-products" tabIndex={-1}>Produtos da categoria</h2>
          <button id="category-order" type="button" className="outline" disabled={busy || members.length<2} onClick={()=>{
            clearNotice()
            setNoticeAt('members')
            pendingFocus.current = 'heading'
            setOrdering(true)
          }}><ListOrdered aria-hidden="true"/> Organizar produtos</button>
        </div>
        {candidates.length>0 && <form onSubmit={event=>{
          event.preventDefault()
          if (!matchingCandidates.some(piece=>piece.id===selectedProduct)) return
          setNoticeAt('associate')
          run(async()=>{
            const result = await updateSelectedProducts({action:'category',ids:[selectedProduct],categoryId:current.id})
            return result.ok && result.changed ? {...result,message:'Produto adicionado à categoria.'} : result
          },()=>{
            setProductQuery('')
            setSelectedProduct('')
            requestAnimationFrame(()=>document.getElementById('category-products')?.focus())
          })
        }}>
          <label>Buscar produto por nome ou referência
            <input type="search" value={productQuery} disabled={busy}
              onChange={event=>{
                setProductQuery(event.currentTarget.value)
                setSelectedProduct('')
              }}/>
          </label>
          <p role="status">{matchingCandidates.length===0 ? 'Nenhum produto encontrado.' :
            matchingCandidates.length===1 ? '1 produto encontrado' : `${matchingCandidates.length} produtos encontrados`}</p>
          {matchingCandidates.length>0 && <fieldset className="category-picker" disabled={busy}>
            <legend>Produto para adicionar</legend>
            <div className="category-picker-results">
              {matchingCandidates.map(piece=><label key={piece.id} className="category-picker-option">
                <input type="radio" name="product" value={piece.id} checked={selectedProduct===piece.id}
                  onChange={()=>setSelectedProduct(piece.id)}/>
                <span>
                  <span>{pieceLabel(piece)}</span>
                  <small>{piece.reference}{piece.categoryId ? ` · ${items.find(item=>item.id===piece.categoryId)?.name}` : ''}</small>
                </span>
              </label>)}
            </div>
          </fieldset>}
          <button className="primary" disabled={busy || !matchingCandidates.some(piece=>piece.id===selectedProduct)}>
            <Plus aria-hidden="true"/> Adicionar à categoria
          </button>
        </form>}
        {noticeAt==='associate' && notice}
      </section>
      <section className="inventory-list" aria-label="Lista de produtos da categoria">
        {noticeAt==='members' && notice}
        {members.length===0 ? <div className="empty"><p>Nenhum produto nesta categoria.</p></div> :
          <ul>{members.map(piece=>{
            const label = pieceLabel(piece)
            return <li key={piece.id} className="inventory-row category-row category-product-row">
              <div className="inventory-thumb">{piece.image ?
                <Image src={piece.image} alt="" unoptimized width={60} height={60}/> : <ImageOff aria-hidden="true"/>}</div>
              <div className="inventory-info"><h2>{label}</h2><span className="inventory-meta">{piece.reference}</span></div>
              <div className="inventory-actions category-actions" role="group" aria-label={`Ações de ${label}`}>
                <button type="button" disabled={busy} onClick={()=>{
                  setNoticeAt('members')
                  run(async()=>{
                    const result = await updateSelectedProducts({action:'category',ids:[piece.id],categoryId:null},current.id)
                    return result.ok && result.changed ? {...result,message:'Produto removido da categoria.'} : result
                  },()=>requestAnimationFrame(()=>document.getElementById('category-products')?.focus()))
                }}><Unlink aria-hidden="true"/> Remover da categoria</button>
              </div>
            </li>
          })}</ul>}
      </section>
    </main>
  }

  return <main ref={panel}>
    <h1 id="categories-heading" tabIndex={-1}>Categorias</h1>
    <section aria-label="Criar categoria">
      <form onSubmit={event=>{
        event.preventDefault()
        setNoticeAt('create')
        const data = new FormData(event.currentTarget)
        run(()=>category(data),()=>setNewCategoryName(''))
      }}>
        <label>Nome da categoria<input name="name" value={newCategoryName} required maxLength={120}
          placeholder="Ex. Acessórios" onChange={event=>setNewCategoryName(event.currentTarget.value)}/></label>
        <button className="primary" disabled={busy}><Plus aria-hidden="true"/> Criar categoria</button>
      </form>
      {noticeAt==='create' && notice}
    </section>
    <section className="inventory-list" aria-label="Lista de categorias">
      {noticeAt==='delete' && notice}
      {items.length===0 ? <div className="empty"><p>Nenhuma categoria cadastrada.</p></div> :
        <ul>{items.map((item,index)=>{
          const count = productCounts[item.id] ?? 0
          const move = (operation:'up'|'down',button:HTMLButtonElement)=>{
            setNoticeAt(`move-${item.id}`)
            run(()=>organize('category',item.id,operation),()=>requestAnimationFrame(()=>{
              if (document.activeElement===document.body) button.focus()
            }))
          }
          return <li key={item.id} className="inventory-row category-row">
            <div className="inventory-thumb"><Tags aria-hidden="true"/></div>
            <div className="inventory-info">
              <h2><button type="button" className="inventory-edit-name" disabled={busy}
                onClick={()=>open(item.id)}>{item.name}</button></h2>
              {noticeAt===`move-${item.id}` && notice}
            </div>
            <div className="inventory-status"><span>{count.toLocaleString('pt-BR')} {count===1?'produto':'produtos'}</span></div>
            <div className="inventory-actions category-actions" role="group" aria-label={`Ações de ${item.name}`}>
              <button type="button" aria-disabled={busy || index===0} aria-label="Mover para cima" title="Mover para cima"
                onClick={event=>{if (!busy && index>0) move('up',event.currentTarget)}}><ArrowUp aria-hidden="true"/></button>
              <button type="button" aria-disabled={busy || index===items.length-1} aria-label="Mover para baixo" title="Mover para baixo"
                onClick={event=>{if (!busy && index<items.length-1) move('down',event.currentTarget)}}><ArrowDown aria-hidden="true"/></button>
              <button type="button" disabled={busy} onClick={()=>open(item.id)}><Pencil aria-hidden="true"/> Editar</button>
              <button type="button" className="category-delete" disabled={busy} aria-label="Excluir categoria" title="Excluir categoria"
                onClick={()=>{
                  if (!window.confirm('Excluir esta categoria? Os produtos ficarão sem categoria.')) return
                  setNoticeAt('delete')
                  run(()=>organize('category',item.id,'remove'),
                    ()=>requestAnimationFrame(()=>document.getElementById('categories-heading')?.focus()))
                }}>
                <Trash2 aria-hidden="true"/>
              </button>
            </div>
          </li>
        })}</ul>}
    </section>
  </main>
}

function pieceLabel(piece: Piece) {
  return piece.name?.trim() || `Peça ${piece.reference}`
}
