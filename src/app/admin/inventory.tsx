'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUp, Plus, ListOrdered, ArrowLeft, PackageOpen, Pencil, Eye, EyeOff, ImageOff, Trash2, Tags } from 'lucide-react'
import { amount, type Piece, type Contact, type Category } from '@/lib/catalog'
import { preview, currency, orderItem } from '@/lib/whatsapp'
import { category, organize, product, reserve, saveProductOrder, updateSelectedProducts } from './manage'
import { InventoryOrder } from './inventory-order'
import { Upload, uploadData, useTask } from './controls'

function Sort({i,length,run}:{i:number;length:number;run:(op:string)=>void}) {
  return <>
    <button disabled={!i} title="Mover para cima" onClick={()=>run('up')}><ArrowUp/></button>
    <button disabled={i===length-1} title="Mover para baixo" onClick={()=>run('down')}><ArrowDown/></button>
  </>
}

export function Categories({items}:{items:Category[]}) {
  const {busy,run,notice} = useTask()
  return <main className="narrow"><h1>Categorias</h1>
    <p>Organize as peças da vitrine. Ao remover uma categoria, os produtos ficam sem categoria.</p>
    <section><form onSubmit={e=>{
      e.preventDefault()
      const form = e.currentTarget
      run(()=>category(new FormData(form)),()=>form.reset())
    }}>
      <label>Nome da categoria<input name="name" required maxLength={120} placeholder="Ex. Acessórios"/></label>
      <button className="primary" disabled={busy}><Plus/> Criar categoria</button>
    </form>
    {notice}
    {items.map((c,i)=>{
      const act = (op:string)=>run(()=>organize('category',c.id,op))
      return <div key={c.id} className="entry"><b>{c.name}</b>
        <fieldset className="tools" disabled={busy} aria-label={c.name}>
          <Sort i={i} length={items.length} run={act}/>
          <button title="Remover categoria" onClick={()=>{if(confirm('Remover esta categoria e manter os produtos?')) act('remove')}}><Trash2/></button>
        </fieldset>
      </div>
    })}
    </section></main>
}

type Options = {categories:Category[];contact:Contact}
function ProductForm({initial,categories,contact,close}:Options & {initial:Piece;close:(saved:boolean)=>void}) {
  const [p,set] = useState(initial)
  const {busy,run,notice} = useTask()
  const price = amount.safeParse(p.price??'')
  return <main>
    <button disabled={busy} onClick={()=>close(false)}><ArrowLeft/> Produtos</button>
    <h1>{p.id?'Editar produto':'Novo produto'}</h1>
    <p>Só a foto é obrigatória. A referência identifica a peça no pedido.</p>
    <div className="split">
      <section><form id="piece" onSubmit={e=>{
        e.preventDefault()
        const data = uploadData(e.currentTarget)
        run(()=>product(data),()=>close(true))
      }}>
        <input type="hidden" name="reference" value={p.reference}/>
        <input type="hidden" name="id" value={p.id}/>
        <Upload label={'Foto · Ref. '+p.reference} name="photo" url={p.image} update={image=>set({...p,image})}/>
        <details open={!!initial.gallery?.length || undefined}>
          <summary>Mais fotos (opcional)</summary>
          {[0, 1, 2].map(index => <Upload key={index} optional name={'extra' + index}
            label={'Foto adicional ' + (index + 1)} url={p.gallery?.[index] || null}
            update={url => {
              const gallery = [...p.gallery ?? []]
              gallery[index] = url ?? ''
              set({ ...p, gallery })
            }}/>)}
        </details>
        <label>Nome do produto<input name="name" value={p.name??''} maxLength={120} onChange={e=>set({...p,name:e.target.value})}/></label>
        <label>Preço (R$)<input inputMode="decimal" name="price" placeholder="Preço a consultar" value={p.price??''}
          aria-invalid={!price.success} onChange={e=>set({...p,price:e.target.value})}/></label>
        {!price.success && <small className="error">Exemplo de preço válido · 29,90</small>}
        <label>Categoria<select name="categoryId" defaultValue={p.categoryId??''}><option value="">Sem categoria</option>
          {categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Descrição<textarea name="description" maxLength={600} value={p.description??''}
          onChange={e=>set({...p,description:e.target.value})}/></label>
        <label className="check"><input type="checkbox" name="includeDescription" checked={p.includeDescription}
          onChange={e=>set({...p,includeDescription:e.target.checked})}/> Incluir descrição na mensagem</label>
      </form></section>
      <section className="sticky"><h2>Prévia do pedido</h2><p>WhatsApp · 1 unidade</p>
        <div className="bubble">{preview(contact,orderItem({...p,price:price.data??null}))}</div>
        {notice}
        <button form="piece" className="primary wide" disabled={busy}>Salvar produto</button>
      </section>
    </div>
  </main>
}

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

const visibilityFilters = ['Todos', 'Ativos', 'Visíveis', 'Ocultos'] as const
type Visibility = typeof visibilityFilters[number]

export function Inventory({pieces,categories,contact,initialVisibility}:Options & {pieces:Piece[];initialVisibility:Visibility}) {
  const [selection,setSelection] = useState<Set<string>>()
  const [batchCategory,setBatchCategory] = useState('')
  const selectTrigger = useRef<HTMLButtonElement>(null)
  const selectResults = useRef<HTMLButtonElement>(null)
  const [ordering,setOrdering] = useState(false)
  const modeHeading = useRef<HTMLHeadingElement>(null)
  const orderTrigger = useRef<HTMLButtonElement>(null)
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
  const [saved,done] = useState(false)
  const [lastHidden, setLastHidden] = useState<string>()
  const undoFocus = useRef<HTMLParagraphElement>(null)
  const {busy,run,notice} = useTask()
  function changeVisibility(piece: Piece) {
    done(false)
    const hide = piece.status === 'ACTIVE'
    run(()=>organize('product', piece.id, hide ? 'hide' : 'show'), ()=>{
      setLastHidden(hide ? piece.id : undefined)
      if (hide) requestAnimationFrame(()=>undoFocus.current?.focus())
    })
  }

  function undoHide() {
    if (!lastHidden) return
    run(()=>organize('product', lastHidden, 'restore'), ()=>{
      setLastHidden(undefined)
      requestAnimationFrame(()=>searchInput.current?.focus())
    })
  }

  function focus(piece?:Piece) {
    set(piece)
    requestAnimationFrame(()=>{
      const heading = document.querySelector('h1')
      if (heading) { heading.tabIndex=-1; heading.focus() }
    })
  }
  const selectedIds = selection ? pieces.filter(piece=>selection.has(piece.id)).map(piece=>piece.id) : []
  const selectedInResults = selection ? matchingPieces.filter(piece=>selection.has(piece.id)).length : 0
  const allResultsSelected = matchingPieces.length>0 && selectedInResults===matchingPieces.length

  function toggleSelection() {
    setSelection(selection ? undefined : new Set())
    setBatchCategory('')
    done(false)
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
    done(false)
    run(()=>updateSelectedProducts(input),()=>{
      setLastHidden(undefined)
      setSelection(new Set())
      setBatchCategory('')
      requestAnimationFrame(()=>selectTrigger.current?.focus())
    })
  }

  function toggleOrdering(open: boolean) {
    setOrdering(open)
    requestAnimationFrame(()=>open ? modeHeading.current?.focus() : orderTrigger.current?.focus())
  }

  if (ordering) return <main>
    <h1 ref={modeHeading} tabIndex={-1}>Organizar vitrine</h1>
    {notice}
    <InventoryOrder pieces={pieces} busy={busy} cancel={()=>toggleOrdering(false)}
      save={(previous,ordered)=>run(()=>saveProductOrder(previous,ordered),()=>toggleOrdering(false))}/>
  </main>

  if (current) return <ProductForm initial={current} contact={contact} categories={categories}
    close={ok=>{done(ok);focus()}}/>
  return <main>
    <div className="heading"><h1>Produtos</h1><div className="bar">
      <Link href="/admin/categorias" className="outline"><Tags aria-hidden="true"/> Categorias</Link>
      <button ref={orderTrigger} className="outline" disabled={busy || !!selection || pieces.length<2} onClick={()=>{
        done(false)
        toggleOrdering(true)
      }}><ListOrdered aria-hidden="true"/> Organizar vitrine</button>
      <button ref={selectTrigger} className="outline" type="button" disabled={busy || (!pieces.length && !selection)}
        aria-pressed={!!selection} onClick={toggleSelection}>{selection ? 'Encerrar seleção' : 'Selecionar'}</button>
      <button className="primary" disabled={busy || !!selection} onClick={()=>{
        done(false)
        run(reserve,r=>focus({id:'',reference:r.reference!,name:null,description:null,price:null,
          categoryId:null,image:null,includeDescription:false,status:'ACTIVE'}))
      }}><Plus aria-hidden="true"/> Novo produto</button>
    </div></div>
    {saved && <div role="status" className="saved">Produto salvo.</div>}
    {lastHidden && <div className="inventory-undo">
      <p ref={undoFocus} tabIndex={-1} role="status">Peça ocultada</p>
      <button className="text-button" disabled={busy} onClick={undoHide}>Desfazer</button>
    </div>}
    {!saved && notice}
    <div className="inventory-controls">
      <div className="inventory-search">
        <label htmlFor="inventory-search">Buscar por nome ou referência</label>
        <div>
          <input ref={searchInput} id="inventory-search" type="search" value={query}
            autoComplete="off" onChange={event=>setQuery(event.currentTarget.value)}/>
          {query && <button className="outline" onClick={()=>{
            setQuery('')
            searchInput.current?.focus()
          }}>Limpar busca</button>}
        </div>
      </div>
      <div className="inventory-filter-group">
        <div className="inventory-filters" role="group" aria-label="Visibilidade na vitrine">
          {visibilityFilters.map(filter => <button key={filter} type="button"
            aria-pressed={visibility === filter} onClick={()=>setVisibility(filter)}>{filter}</button>)}
        </div>
        <select className="inventory-category-filter" aria-label="Filtrar por categoria"
          value={activeCategory} data-filtered={!!activeCategory} disabled={!categories.length}
          onChange={event=>setCategoryFilter(event.currentTarget.value)}>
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
    </div>}
    <section aria-label="Lista de produtos" className="inventory-list">
      {!pieces.length ? <div className="empty"><PackageOpen/><h2>Comece com uma foto</h2>
        <p>Adicione sua primeira peça. A referência é gerada automaticamente.</p></div> :
        !matchingPieces.length ? <div className="empty"><h2>Nenhum produto encontrado</h2>
          <p>Experimente mudar o filtro ou a busca.</p></div> :
        <ul>{matchingPieces.map(p=>{
          const active = p.status==='ACTIVE'
          const name = p.name?.trim() || `Peça ${p.reference}`
          const visibilityAction = active ? 'Ocultar' : 'Exibir na vitrine'
          const status = active ? p.image ? 'Visível' : 'Ativo' : 'Oculto'
          const StatusIcon = active ? p.image ? Eye : ImageOff : EyeOff
          const thumbnail = p.image ? <Image src={p.image} alt="" unoptimized width={60} height={60}/>
            : <ImageOff aria-hidden="true"/>
          const edit = ()=>focus(p)
          return <li key={p.id} className="inventory-row" data-selection={!!selection}>
            {selection && <label className="inventory-checkbox">
              <input type="checkbox" checked={selection.has(p.id)} disabled={busy}
                aria-label={`Selecionar ${name}`} onChange={event=>markProducts([p.id],event.currentTarget.checked)}/>
            </label>}
            {selection ? <div className="inventory-thumb">{thumbnail}</div> :
              <button type="button" className="inventory-thumb inventory-edit-thumb" disabled={busy} tabIndex={-1}
                aria-label={`Editar ${name} pela miniatura`} onClick={edit}>{thumbnail}</button>}
            <div className="inventory-info">
              <h2>{selection ? name :
                <button type="button" className="inventory-edit-name" disabled={busy} onClick={edit}>{name}</button>}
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
              <button disabled={busy} onClick={edit}><Pencil aria-hidden="true"/> Editar</button>
              <button type="button" className="inventory-visibility-button" data-hidden={!active}
                disabled={busy} aria-label={visibilityAction} title={visibilityAction}
                onClick={()=>changeVisibility(p)}>
                {active ? <Eye aria-hidden="true"/> : <EyeOff aria-hidden="true"/>}
              </button>
            </div>}
          </li>
        })}</ul>}
    </section>
  </main>
}
