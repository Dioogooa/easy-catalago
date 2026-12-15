'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useTransition, type FormEvent, type RefCallback } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, ListOrdered, ArrowLeft, PackageOpen, Pencil, Eye, EyeOff, ImageOff, Trash2, Tags, Check, CircleAlert } from 'lucide-react'
import { amount, normalizeSearch, type Piece, type Contact, type Category } from '@/lib/catalog'
import { preview, currency, orderItem } from '@/lib/whatsapp'
import { organize, product, reserve, saveProductOrder, updateSelectedProducts, type ProductSave } from './manage'
import { InventoryOrder } from './inventory-order'
import { Upload, uploadData, useTask } from './controls'
import { usePanelEntry } from './panel-entry'

type Options = {categories:Category[];contact:Contact}
type ProductError = Extract<Awaited<ReturnType<typeof product>>, {ok:false}>
type EditorError = ProductError | {uncertain:true}

function ProductForm({initial,categories,contact,close,headingRef}:Options & {
  initial:Piece;close:(saved?:ProductSave)=>void;headingRef:RefCallback<HTMLHeadingElement>
}) {
  const [p,set] = useState(initial)
  const [busy,start] = useTransition()
  const [error,setError] = useState<EditorError>()
  const submitting = useRef(false)
  const problem = useRef<HTMLDivElement>(null)
  const saveButton = useRef<HTMLButtonElement>(null)
  const price = amount.safeParse(p.price??'')
  const rejected = error && 'field' in error ? error : undefined
  const uncertain = error && 'uncertain' in error
  const priceError = !price.success ? 'Exemplo de preço válido · 29,90' : rejected?.field==='price' ? rejected.message : undefined
  const pendingLabel = initial.id ? 'Salvando alterações…' : 'Cadastrando produto…'
  const errorMessage = uncertain
    ? `Não foi possível confirmar se o produto foi salvo. Confira a Ref. ${p.reference} na lista antes de tentar novamente.`
    : error && 'message' in error ? error.message : undefined

  useEffect(()=>{
    if (!error || busy) return
    if (document.activeElement===document.body) saveButton.current?.focus({preventScroll:true})
    problem.current?.scrollIntoView({block:'nearest'})
  },[error,busy])

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const data = uploadData(event.currentTarget)
    submitting.current = true
    setError(undefined)
    start(async()=>{
      let result: Awaited<ReturnType<typeof product>>
      try {
        result = await product(data)
      } catch {
        setError({uncertain:true})
        return
      } finally {
        submitting.current = false
      }
      if (result.ok) close(result)
      else setError(result)
    })
  }

  return <>
    <button type="button" disabled={busy} onClick={()=>close()}><ArrowLeft aria-hidden="true"/> Produtos</button>
    <h1 ref={headingRef} tabIndex={-1}>{p.id?'Editar produto':'Novo produto'}</h1>
    <p>Só a foto é obrigatória. A referência identifica a peça no pedido.</p>
    <div className="split">
      <section><form id="piece" onSubmit={submit} onChange={event=>{
        if (event.target instanceof HTMLInputElement && rejected?.field === event.target.name) setError(undefined)
      }}>
        <fieldset className="product-fields" disabled={busy} aria-label="Dados do produto">
          <input type="hidden" name="reference" value={p.reference}/>
          <input type="hidden" name="id" value={p.id}/>
          <Upload label={'Foto · Ref. '+p.reference} name="photo" url={p.image} update={image=>set({...p,image})}
            serverError={rejected?.field==='photo' ? rejected.message : undefined}/>
          <details open={!!initial.gallery?.length || undefined}>
            <summary>Mais fotos (opcional)</summary>
            {(['extra0','extra1','extra2'] as const).map((name,index) => <Upload key={name} optional name={name}
              label={'Foto adicional ' + (index + 1)} url={p.gallery?.[index] || null}
              serverError={rejected?.field===name ? rejected.message : undefined}
              update={url => {
                const gallery = [...p.gallery ?? []]
                gallery[index] = url ?? ''
                if (rejected?.field===name) setError(undefined)
                set({...p,gallery})
              }}/>)}
          </details>
          <label>Nome do produto<input name="name" value={p.name??''} maxLength={120} onChange={e=>set({...p,name:e.target.value})}/></label>
          <div>
            <label htmlFor="product-price">Preço (R$)</label>
            <input id="product-price" inputMode="decimal" name="price" placeholder="Preço a consultar" value={p.price??''}
              aria-invalid={!!priceError} aria-describedby={priceError ? 'product-price-error' : undefined}
              onChange={e=>set({...p,price:e.target.value})}/>
            {priceError && <small id="product-price-error" className="error">{priceError}</small>}
          </div>
          <label>Categoria<select name="categoryId" defaultValue={p.categoryId??''}><option value="">Sem categoria</option>
            {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <div>
            <label htmlFor="product-description">Descrição</label>
            <textarea id="product-description" name="description" maxLength={600} value={p.description??''}
              onChange={e=>set({...p,description:e.target.value})}/>
          </div>
          <label className="check"><input type="checkbox" name="includeDescription" checked={p.includeDescription}
            onChange={e=>set({...p,includeDescription:e.target.checked})}/> Incluir descrição na mensagem</label>
        </fieldset>
      </form></section>
      <section className="sticky"><h2>Prévia do pedido</h2><p>WhatsApp · 1 unidade</p>
        <div className="bubble">{preview(contact,orderItem({...p,price:price.data??null}))}</div>
        <div role="status" className="inventory-sr-only">{busy ? pendingLabel : ''}</div>
        <div ref={problem} className="product-save-problem" data-visible={!!errorMessage}>
          <div role="alert" className="product-save-error">
            {errorMessage && <><CircleAlert aria-hidden="true"/><span>{errorMessage}</span></>}
          </div>
          {uncertain && <a href="/admin/produtos" target="_blank" rel="noopener">Conferir lista (nova aba)</a>}
        </div>
        <button ref={saveButton} type="submit" form="piece" className="primary wide product-submit" aria-disabled={busy}>
          {busy && <span className="product-save-indicator" aria-hidden="true"/>}
          {busy ? pendingLabel : 'Salvar produto'}
        </button>
      </section>
    </div>
  </>
}

const visibilityFilters = ['Todos', 'Ativos', 'Visíveis', 'Ocultos'] as const
type Visibility = typeof visibilityFilters[number]

export function Inventory({pieces,categories,contact,initialVisibility,publicShowcase}:
  Options & {pieces:Piece[];initialVisibility:Visibility;publicShowcase:boolean}) {
  const [selection,setSelection] = useState<Set<string>>()
  const [batchCategory,setBatchCategory] = useState('')
  const selectTrigger = useRef<HTMLButtonElement>(null)
  const selectResults = useRef<HTMLButtonElement>(null)
  const [ordering,setOrdering] = useState(false)
  const modeHeading = useRef<HTMLHeadingElement>(null)
  const orderTrigger = useRef<HTMLButtonElement>(null)
  const pendingOrderFocus = useRef(false)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [visibility, setVisibility] = useState(initialVisibility)
  const searchInput = useRef<HTMLInputElement>(null)
  const term = normalizeSearch(query.trim())
  const activeCategory = categories.find(category=>category.id===categoryFilter)?.id ?? ''
  const matchingPieces = pieces.filter(piece => {
    if (activeCategory && piece.categoryId !== activeCategory) return false
    if (visibility === 'Ativos' && piece.status !== 'ACTIVE') return false
    if (visibility === 'Visíveis' && (piece.status !== 'ACTIVE' || !piece.image)) return false
    if (visibility === 'Ocultos' && piece.status === 'ACTIVE') return false
    return normalizeSearch(piece.name ?? '').includes(term) || normalizeSearch(piece.reference).includes(term)
  })
  const [current,set] = useState<Piece>()
  const panel = usePanelEntry(ordering ? 'order' : current ? 'editor' : 'list')
  const shouldFocusHeading = useRef(false)
  const focusHeading = useCallback((heading:HTMLHeadingElement|null)=>{
    if (!heading || !shouldFocusHeading.current) return
    shouldFocusHeading.current = false
    heading.focus()
  },[])
  const [saved,setSaved] = useState<ProductSave>()
  const [highlight,setHighlight] = useState<string>()
  useEffect(()=>{
    if (!highlight) return
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const clearHighlight = ()=>setHighlight(undefined)
    motion.addEventListener('change',clearHighlight)
    return ()=>motion.removeEventListener('change',clearHighlight)
  },[highlight])
  const [unrefreshed,setUnrefreshed] = useState<{id:string;pieces:Piece[]}>()
  const staleProduct = unrefreshed?.pieces===pieces ? unrefreshed.id : undefined
  const [refreshing,startRefresh] = useTransition()
  const savedPiece = saved && pieces.find(piece=>piece.id===saved.id)
  const savedVisible = !!saved && matchingPieces.some(piece=>piece.id===saved.id)
  const router = useRouter()
  const [lastHidden, setLastHidden] = useState<{id:string;message:string}>()
  const [batchNotice,setBatchNotice] = useState(false)
  const undoFocus = useRef<HTMLDivElement>(null)
  const {busy,run,notice,clearNotice} = useTask()

  useLayoutEffect(()=>{
    if (busy || !pendingOrderFocus.current) return
    pendingOrderFocus.current = false
    if (ordering) modeHeading.current?.focus()
    else if (orderTrigger.current && !orderTrigger.current.disabled) orderTrigger.current.focus()
    else panel.current?.querySelector<HTMLElement>('#inventory-heading')?.focus()
  },[busy,ordering,panel])

  function clearSaved() {
    setSaved(undefined)
    setHighlight(undefined)
  }

  function changeVisibility(piece: Piece) {
    clearSaved()
    setBatchNotice(false)
    const hide = piece.status === 'ACTIVE'
    run(()=>organize('product', piece.id, hide ? 'hide' : 'show'), result=>{
      if (hide && result.changed) {
        setLastHidden({id:piece.id,message:result.message})
        requestAnimationFrame(()=>undoFocus.current?.focus())
      } else {
        setLastHidden(undefined)
        requestAnimationFrame(()=>{
          if (document.activeElement===document.body) searchInput.current?.focus()
        })
      }
    })
  }

  function undoHide() {
    if (!lastHidden) return
    setBatchNotice(false)
    run(()=>organize('product', lastHidden.id, 'restore'), ()=>{
      setLastHidden(undefined)
      requestAnimationFrame(()=>searchInput.current?.focus())
    })
  }

  function focus(piece?:Piece) {
    if (piece) {
      clearSaved()
      clearNotice()
    }
    shouldFocusHeading.current = true
    set(piece)
  }
  const selectedIds = selection ? [...selection] : []
  const selectedInResults = selection ? matchingPieces.filter(piece=>selection.has(piece.id)).length : 0
  const allResultsSelected = matchingPieces.length>0 && selectedInResults===matchingPieces.length

  function toggleSelection() {
    setSelection(selection ? undefined : new Set())
    setBatchCategory('')
    clearSaved()
    if (!lastHidden || batchNotice) clearNotice()
    requestAnimationFrame(()=>selection ? selectTrigger.current?.focus() : selectResults.current?.focus())
  }

  function markProducts(ids: string[], checked: boolean) {
    setSelection(previous=>{
      const next = new Set(previous)
      for (const id of ids) {
        if (checked) next.add(id)
        else next.delete(id)
      }
      return next
    })
  }

  function applyBatch(action: 'hide' | 'show' | 'category' | 'delete') {
    if (!selectedIds.length) return
    if (action === 'delete' && !window.confirm(
      `Excluir permanentemente ${selectedIds.length === 1 ? '1 produto' : `${selectedIds.length} produtos`}?`
    )) return
    const input = action === 'category'
      ? {action, ids:selectedIds, categoryId:batchCategory==='none' ? null : batchCategory}
      : {action, ids:selectedIds}
    clearSaved()
    setBatchNotice(true)
    run(()=>updateSelectedProducts(input),()=>{
      setLastHidden(undefined)
      setSelection(new Set())
      setBatchCategory('')
      requestAnimationFrame(()=>selectTrigger.current?.focus())
    })
  }

  function toggleOrdering(open: boolean) {
    pendingOrderFocus.current = true
    setOrdering(open)
  }

  if (ordering) return <main ref={panel}>
    <h1 ref={modeHeading} tabIndex={-1}>Organizar vitrine</h1>
    <InventoryOrder pieces={pieces} busy={busy} notice={notice} cancel={()=>{clearNotice();toggleOrdering(false)}}
      save={(previous,ordered)=>run(()=>saveProductOrder(previous,ordered),()=>toggleOrdering(false))}/>
  </main>

  return <main ref={panel}>
    {!current && <div className="heading"><h1 id="inventory-heading" ref={focusHeading} tabIndex={-1}>Produtos</h1><div className="bar">
      <Link href="/admin/categorias" className="outline"><Tags aria-hidden="true"/> Categorias</Link>
      <button ref={orderTrigger} className="outline" disabled={busy || !!selection || pieces.length<2} onClick={()=>{
        clearSaved()
        clearNotice()
        setBatchNotice(false)
        toggleOrdering(true)
      }}><ListOrdered aria-hidden="true"/> Organizar vitrine</button>
      <button ref={selectTrigger} className="outline" type="button" disabled={busy || (!pieces.length && !selection)}
        aria-pressed={!!selection} onClick={toggleSelection}>{selection ? 'Encerrar seleção' : 'Selecionar'}</button>
      <button className="primary" disabled={busy || !!selection} onClick={()=>{
        clearSaved()
        setBatchNotice(false)
        run(reserve,r=>focus({id:'',reference:r.reference!,name:null,description:null,price:null,
          categoryId:null,image:null,includeDescription:false,status:'ACTIVE'}))
      }}><Plus aria-hidden="true"/> Novo produto</button>
    </div></div>}
    <div className="product-save-confirmation" data-visible={!current && (!!saved || !!staleProduct)}>
      <div role="status" className="product-save-status">
        {saved && <>
          <span className="product-save-check"><Check aria-hidden="true"/></span>
          <span>{saved.operation==='created' ? 'Produto cadastrado' : 'Alterações do produto salvas'} · Ref. {saved.reference}</span>
        </>}
      </div>
      {!current && staleProduct && <div className="product-save-followup">
        <p>Atualize a lista para abrir o produto salvo.</p>
        <button type="button" className="outline" disabled={refreshing}
          onClick={()=>startRefresh(()=>router.refresh())}>{refreshing ? 'Atualizando lista…' : 'Atualizar lista'}</button>
      </div>}
      {savedPiece && !savedVisible && !staleProduct && <div className="product-save-followup">
        <p>O produto está fora dos filtros atuais.</p>
        <button type="button" className="outline" onClick={()=>focus(savedPiece)}>Ver produto</button>
      </div>}
    </div>
    {current ? <ProductForm initial={current} contact={contact} categories={categories} headingRef={focusHeading} close={result=>{
      setSaved(result)
      if (result?.listNeedsRefresh) setUnrefreshed({id:result.id,pieces})
      setHighlight(result && !result.listNeedsRefresh &&
        window.matchMedia('(prefers-reduced-motion: no-preference)').matches ? result.id : undefined)
      focus()
    }}/> : <>
    <div className="inventory-controls">
      <div className="inventory-search">
        <label htmlFor="inventory-search">Buscar por nome ou referência</label>
        <div>
          <input ref={searchInput} id="inventory-search" type="search" value={query}
            autoComplete="off" onChange={event=>{setHighlight(undefined);setQuery(event.currentTarget.value)}}/>
          {query && <button className="outline" onClick={()=>{
            setHighlight(undefined)
            setQuery('')
            searchInput.current?.focus()
          }}>Limpar busca</button>}
        </div>
      </div>
      <div className="inventory-filter-group">
        <div className="inventory-filters" role="group" aria-label="Exibição dos produtos">
          {visibilityFilters.map(filter => <button key={filter} type="button"
            aria-pressed={visibility === filter} onClick={()=>{setHighlight(undefined);setVisibility(filter)}}>
            {filter==='Visíveis' && !publicShowcase ? 'Prontos para exibir' : filter}
          </button>)}
        </div>
        <select className="inventory-category-filter" aria-label="Filtrar por categoria"
          value={activeCategory} data-filtered={!!activeCategory} disabled={!categories.length}
          onChange={event=>{setHighlight(undefined);setCategoryFilter(event.currentTarget.value)}}>
          <option value="">Todas as categorias</option>
          {categories.map(category=><option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </div>
    </div>
    <p className="inventory-count" role="status">
      {matchingPieces.length === 1 ? '1 produto encontrado' : `${matchingPieces.length} produtos encontrados`}
    </p>
    {selection && <div className="inventory-batch" role="group" aria-label="Ações para produtos selecionados">
      <div className="bar">
        <p role="status">{selectedIds.length === 1 ? '1 selecionado' : `${selectedIds.length} selecionados`}
          {selectedIds.length>selectedInResults && ` · ${selectedIds.length-selectedInResults} fora dos resultados`}
        </p>
        <button ref={selectResults} className="outline" type="button" disabled={busy || !matchingPieces.length}
          aria-describedby={matchingPieces.length !== pieces.length ? "inventory-selection-scope" : undefined}
          onClick={()=>markProducts(matchingPieces.map(piece=>piece.id),!allResultsSelected)}>
          {allResultsSelected ? 'Desmarcar resultados' : 'Selecionar todos'}
        </button>
        {matchingPieces.length !== pieces.length && <small id="inventory-selection-scope">Somente os resultados atuais</small>}
        {selectedIds.length>0 && <button className="text-button" type="button" disabled={busy}
          onClick={()=>setSelection(new Set())}>Limpar seleção</button>}
      </div>
      {selectedIds.length>0 && <div className="inventory-batch-actions">
        <div className="bar inventory-batch-icons">
          <button className="outline" type="button" disabled={busy} aria-label="Ocultar" title="Ocultar"
            onClick={()=>applyBatch('hide')}><EyeOff aria-hidden="true"/></button>
          <button className="outline" type="button" disabled={busy} aria-label="Exibir" title="Exibir"
            onClick={()=>applyBatch('show')}><Eye aria-hidden="true"/></button>
          <button className="outline inventory-delete" type="button" disabled={busy}
            aria-label="Excluir produtos" title="Excluir produtos"
            onClick={()=>applyBatch('delete')}><Trash2 aria-hidden="true"/></button>
        </div>
        <div className="inventory-batch-category">
          <div className="inventory-category-field">
            <label htmlFor="batch-category">Categoria dos selecionados</label>
            <select id="batch-category" value={batchCategory} disabled={busy}
              onChange={event=>setBatchCategory(event.currentTarget.value)}>
              <option value="">Escolha a categoria</option>
              <option value="none">Sem categoria</option>
              {categories.map(category=><option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>
          <button className="outline" type="button" disabled={busy || !batchCategory}
            onClick={()=>applyBatch('category')}>Alterar categoria</button>
        </div>
      </div>}
      {batchNotice && notice}
    </div>}
    <section aria-label="Lista de produtos" className="inventory-list">
      {!saved && (!batchNotice || lastHidden) && <div ref={undoFocus} tabIndex={lastHidden ? -1 : undefined}
        className={lastHidden ? 'inventory-undo' : undefined}>
        {batchNotice ? <span>{lastHidden?.message}</span> : notice}
        {lastHidden && <button className="text-button" disabled={busy} onClick={undoHide}>Desfazer</button>}
      </div>}
      {!pieces.length ? <div className="empty"><PackageOpen/><h2>Comece com uma foto</h2>
        <p>Adicione sua primeira peça. A referência é gerada automaticamente.</p></div> :
        !matchingPieces.length ? <div className="empty"><h2>Nenhum produto encontrado</h2>
          <p>Experimente mudar o filtro ou a busca.</p></div> :
        <ul>{matchingPieces.map(p=>{
          const active = p.status==='ACTIVE'
          const name = p.name?.trim() || `Peça ${p.reference}`
          const visibilityAction = active ? 'Ocultar' : 'Exibir na vitrine'
          const visible = active && !!p.image && publicShowcase
          const status = active ? visible ? 'Visível' : 'Ativo' : 'Oculto'
          const StatusIcon = active ? p.image ? Eye : ImageOff : EyeOff
          const thumbnail = p.image ? <Image src={p.image} alt="" unoptimized width={60} height={60}/>
            : <ImageOff aria-hidden="true"/>
          const edit = ()=>focus(p)
          const editDisabled = busy || staleProduct===p.id
          return <li key={p.id} className="inventory-row" data-selection={!!selection}
            data-recently-saved={highlight===p.id} onAnimationEnd={highlight===p.id ? event=>{
              if (event.animationName==='product-row-saved') setHighlight(undefined)
            } : undefined}>
            {selection && <label className="inventory-checkbox">
              <input type="checkbox" checked={selection.has(p.id)} disabled={busy}
                aria-label={`Selecionar ${name}`} onChange={event=>markProducts([p.id],event.currentTarget.checked)}/>
            </label>}
            {selection ? <div className="inventory-thumb">{thumbnail}</div> :
              <button type="button" className="inventory-thumb inventory-edit-thumb" disabled={editDisabled} tabIndex={-1}
                aria-label={`Editar ${name} pela miniatura`} onClick={edit}>{thumbnail}</button>}
            <div className="inventory-info">
              <h2>{selection ? name :
                <button type="button" className="inventory-edit-name" disabled={editDisabled} onClick={edit}>{name}</button>}
              </h2>
              <div className="inventory-meta">
                {p.name?.trim() && <span>Ref. {p.reference}</span>}
                <span>{p.price===null?'Preço a consultar':currency(Number(p.price))}</span>
              </div>
            </div>
            <div className="inventory-status">
              <span className={active && p.image ? 'is-active' : undefined}>
                <StatusIcon aria-hidden="true"/> {status}
              </span>
              {!p.image && <span>Sem foto</span>}
            </div>
            {!selection && <div className="inventory-actions">
              <button disabled={editDisabled} onClick={edit}><Pencil aria-hidden="true"/> Editar</button>
              <button type="button" className="inventory-visibility-button" data-hidden={!active}
                disabled={busy} aria-label={visibilityAction} title={visibilityAction}
                onClick={()=>changeVisibility(p)}>
                {active ? <Eye aria-hidden="true"/> : <EyeOff aria-hidden="true"/>}
              </button>
            </div>}
          </li>
        })}</ul>}
    </section>
    </>}
  </main>
}
