'use client'

import Image from 'next/image'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, ImageOff, ListOrdered, Pencil, Plus, Tags, Trash2, Unlink } from 'lucide-react'
import { normalizeSearch, type Category, type Piece } from '@/lib/catalog'
import { useTask } from './controls'
import { InventoryOrder } from './inventory-order'
import { DeleteConfirmation, type DeleteConfirmationContent } from './delete-confirmation'
import { PanelNotifications, type PanelToast } from './panel-toast'
import { category, organize, renameCategory, saveProductOrder, updateSelectedProducts, type Result } from './manage'

export function Categories({items,productCounts,pieces}: {items:Category[];productCounts:Record<string,number>;pieces:Piece[]}) {
  const [editing,setEditing] = useState<string>()
  const [categoryName,setCategoryName] = useState('')
  const [newCategoryName,setNewCategoryName] = useState('')
  const [productQuery,setProductQuery] = useState('')
  const [selectedProduct,setSelectedProduct] = useState('')
  const [ordering,setOrdering] = useState(false)
  const [deleteTarget,setDeleteTarget] = useState<{id: string; name: string; productCount: number; content: DeleteConfirmationContent}>()
  const deleteDialog = useRef<HTMLDialogElement>(null)
  const deleteTrigger = useRef<HTMLButtonElement>(null)
  const deleteDecision = useRef<'cancel' | 'confirm' | undefined>(undefined)
  const heading = useRef<HTMLHeadingElement>(null)
  const orderTrigger = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'heading' | 'order-trigger' | undefined>(undefined)
  const {busy,run} = useTask()
  const [toast,setToast] = useState<PanelToast>()
  const toastId = useRef(0)
  const queuedToast = useRef<PanelToast | undefined>(undefined)
  const taskInFlight = useRef(false)
  const dismissToast = useCallback((id: number, restoreFocus?: boolean) => {
    if (restoreFocus) heading.current?.focus({ preventScroll: true })
    setToast(currentToast=>currentToast?.id===id ? undefined : currentToast)
  }, [setToast])
  const notification = <PanelNotifications toast={toast} persistent={toast?.tone==='error'} dismiss={dismissToast}/>
  const pending = <div role="status">{busy ? 'Aguarde…' : ''}</div>
  const current = items.find(item=>item.id===editing)

  useLayoutEffect(()=>{
    const target = pendingFocus.current
    if (busy || !target) return
    pendingFocus.current = undefined
    if (target==='order-trigger' && orderTrigger.current && !orderTrigger.current.disabled) orderTrigger.current.focus()
    else heading.current?.focus()
  },[busy,editing,ordering])

  function runCategoryTask(job: ()=>Promise<Result>, success: Pick<PanelToast, 'title' | 'detail'>, afterSuccess?: ()=>void) {
    if (busy || taskInFlight.current) return
    taskInFlight.current = true
    setToast(undefined)
    run(job,afterSuccess,result=>{
      taskInFlight.current = false
      const feedback: PanelToast = {
        id: ++toastId.current,
        ...(result.ok ? {tone:'success',...success} :
          {tone:'error',title:'Não foi possível concluir a ação',detail:result.message}),
      }
      if (deleteDialog.current?.open) queuedToast.current = feedback
      else setToast(feedback)
    })
  }

  function open(key?: string) {
    setProductQuery('')
    setSelectedProduct('')
    setOrdering(false)
    setCategoryName(items.find(item=>item.id===key)?.name ?? '')
    pendingFocus.current = 'heading'
    setEditing(key)
  }

  function askToDelete(item: Category, productCount: number, trigger: HTMLButtonElement) {
    const dialog = deleteDialog.current
    if (!dialog || dialog.open || deleteTarget || busy) return
    deleteDecision.current = undefined
    deleteTrigger.current = trigger
    trigger.focus({ preventScroll: true })
    const description = productCount > 0
      ? productCount === 1
        ? 'O produto desta categoria ficará sem categoria e continuará na loja.'
        : `Os ${productCount.toLocaleString('pt-BR')} produtos desta categoria ficarão sem categoria e continuarão na loja.`
      : 'A categoria será removida. Os produtos da loja serão mantidos.'
    setDeleteTarget({
      id: item.id,
      name: item.name,
      productCount,
      content: {
        title: `Excluir “${item.name}”?`,
        description,
        confirmLabel: 'Excluir categoria',
        sheet: window.matchMedia('(max-width:780px)').matches,
      },
    })
  }

  function closeDelete(decision: 'cancel' | 'confirm') {
    if (!deleteTarget || deleteDecision.current) return
    deleteDecision.current = decision
    setDeleteTarget(undefined)
    if (decision === 'confirm') runCategoryTask(()=>organize('category',deleteTarget.id,'remove'), {
      title:'Categoria excluída',
      detail: deleteTarget.productCount ? deleteTarget.name+' · Os produtos continuam na loja, sem categoria.' : deleteTarget.name,
    })
  }

  function finishDelete() {
    deleteDialog.current?.close()
    if (queuedToast.current) {
      setToast(queuedToast.current)
      queuedToast.current = undefined
    }
    const trigger = deleteTrigger.current
    if (deleteDecision.current === 'cancel' && trigger?.isConnected && !trigger.disabled) {
      trigger.focus({ preventScroll: true })
    } else {
      heading.current?.focus()
    }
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

    if (ordering) return <main>
      {notification}
      <h1 ref={heading} id="categories-heading" tabIndex={-1}>Organizar produtos da categoria</h1>
      {pending}
      <InventoryOrder pieces={members} busy={busy} category cancel={finishOrder}
        save={(previous,ordered)=>runCategoryTask(()=>saveProductOrder(previous,ordered,current.id),
          {title:'Ordem dos produtos salva',detail:current.name},finishOrder)}/>
    </main>

    return <main>
      {notification}
      <button type="button" className="category-back" disabled={busy} onClick={()=>open()}><ArrowLeft aria-hidden="true"/> Voltar para categorias</button>
      <h1 ref={heading} id="categories-heading" tabIndex={-1}>Editar categoria</h1>
      <section>
        <form onSubmit={event=>{
          event.preventDefault()
          const name = new FormData(event.currentTarget).get('name')
          const savedName = String(name ?? '').trim()
          runCategoryTask(()=>renameCategory(current.id,name),{title:'Categoria atualizada',detail:savedName},
            ()=>setCategoryName(savedName))
        }}>
          <label>Nome da categoria<input name="name" value={categoryName} required maxLength={120}
            onChange={event=>setCategoryName(event.currentTarget.value)}/></label>
          <button className="primary" disabled={busy}>Salvar categoria</button>
        </form>
        {pending}
      </section>
      <section aria-labelledby="category-products">
        <div className="heading">
          <h2 id="category-products">Produtos da categoria</h2>
          <button ref={orderTrigger} type="button" className="outline" disabled={busy || members.length<2} onClick={()=>{
            pendingFocus.current = 'heading'
            setOrdering(true)
          }}><ListOrdered aria-hidden="true"/> Organizar produtos</button>
        </div>
        {candidates.length>0 && <form onSubmit={event=>{
          event.preventDefault()
          const piece = matchingCandidates.find(item=>item.id===selectedProduct)
          if (!piece) return
          runCategoryTask(()=>updateSelectedProducts({action:'category',ids:[piece.id],categoryId:current.id}),
            {title:'Produto adicionado à categoria',detail:pieceLabel(piece)},()=>{
              setProductQuery('')
              setSelectedProduct('')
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
      </section>
      <section className="inventory-list" aria-label="Lista de produtos da categoria">
        {members.length===0 ? <div className="empty"><p>Nenhum produto nesta categoria.</p></div> :
          <ul>{members.map(piece=>{
            const label = pieceLabel(piece)
            return <li key={piece.id} className="inventory-row category-row category-product-row">
              <div className="inventory-thumb">{piece.image ?
                <Image src={piece.image} alt="" unoptimized width={60} height={60}/> : <ImageOff aria-hidden="true"/>}</div>
              <div className="inventory-info"><h2>{label}</h2><span className="inventory-meta">{piece.reference}</span></div>
              <div className="inventory-actions category-actions" role="group" aria-label={`Ações de ${label}`}>
                <button type="button" disabled={busy} onClick={()=>runCategoryTask(()=>updateSelectedProducts(
                  {action:'category',ids:[piece.id],categoryId:null},current.id
                ),{title:'Produto removido da categoria',detail:label + ' continua na loja.'})}>
                  <Unlink aria-hidden="true"/> Remover da categoria
                </button>
              </div>
            </li>
          })}</ul>}
      </section>
    </main>
  }

  return <main>
    {notification}
    <h1 ref={heading} id="categories-heading" tabIndex={-1}>Categorias</h1>
    <section aria-label="Criar categoria">
      <form onSubmit={event=>{
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        runCategoryTask(()=>category(data),{title:'Categoria criada',detail:newCategoryName.trim()},()=>setNewCategoryName(''))
      }}>
        <label>Nome da categoria<input name="name" value={newCategoryName} required maxLength={120} placeholder="Ex. Acessórios"
          onChange={event=>setNewCategoryName(event.currentTarget.value)}/></label>
        <button className="primary" disabled={busy}><Plus aria-hidden="true"/> Criar categoria</button>
      </form>
    </section>
    {pending}
    <section className="inventory-list" aria-label="Lista de categorias">
      {items.length===0 ? <div className="empty"><p>Nenhuma categoria cadastrada.</p></div> :
        <ul>{items.map((item,index)=>{
          const count = productCounts[item.id] ?? 0
          const act = (operation: 'up' | 'down')=>runCategoryTask(()=>organize('category',item.id,operation),
            {title:'Posição da categoria atualizada',detail:item.name})
          return <li key={item.id} className="inventory-row category-row">
            <div className="inventory-thumb"><Tags aria-hidden="true"/></div>
            <div className="inventory-info">
              <h2><button type="button" className="inventory-edit-name" disabled={busy}
                onClick={()=>open(item.id)}>{item.name}</button></h2>
            </div>
            <div className="inventory-status"><span>{count.toLocaleString('pt-BR')} {count===1?'produto':'produtos'}</span></div>
            <div className="inventory-actions category-actions" role="group" aria-label={`Ações de ${item.name}`}>
              <button type="button" disabled={busy || index===0} aria-label="Mover para cima" title="Mover para cima"
                onClick={()=>act('up')}><ArrowUp aria-hidden="true"/></button>
              <button type="button" disabled={busy || index===items.length-1} aria-label="Mover para baixo" title="Mover para baixo"
                onClick={()=>act('down')}><ArrowDown aria-hidden="true"/></button>
              <button type="button" disabled={busy} onClick={()=>open(item.id)}><Pencil aria-hidden="true"/> Editar</button>
              <button type="button" className="category-delete" disabled={busy} aria-label="Excluir categoria" title="Excluir categoria"
                onClick={event=>askToDelete(item,count,event.currentTarget)}>
                <Trash2 aria-hidden="true"/>
              </button>
            </div>
          </li>
        })}</ul>}
    </section>
    <DeleteConfirmation dialog={deleteDialog} content={deleteTarget?.content} finish={finishDelete}
      cancel={()=>closeDelete('cancel')} confirm={()=>closeDelete('confirm')}/>
  </main>
}

function pieceLabel(piece: Piece) {
  return piece.name?.trim() || `Peça ${piece.reference}`
}
