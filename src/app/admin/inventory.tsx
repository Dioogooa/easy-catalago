'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUp, Plus, ArrowLeft, PackageOpen, Pencil, EyeOff, Eye, Trash2, Tags } from 'lucide-react'
import { amount, type Piece, type Contact, type Category } from '@/lib/catalog'
import { preview, currency, orderItem } from '@/lib/whatsapp'
import { category, organize, product, reserve } from './manage'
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

export function Inventory({pieces,categories,contact}:Options & {pieces:Piece[]}) {
  const [current,set] = useState<Piece>()
  const [saved,done] = useState(false)
  const {busy,run,notice} = useTask()
  function focus(piece?:Piece) {
    set(piece)
    requestAnimationFrame(()=>{
      const heading = document.querySelector('h1')
      if (heading) { heading.tabIndex=-1; heading.focus() }
    })
  }
  if (current) return <ProductForm initial={current} contact={contact} categories={categories}
    close={ok=>{done(ok);focus()}}/>
  return <main>
    <div className="heading"><h1>Produtos</h1><div className="bar">
      <Link href="/admin/categorias" className="outline"><Tags aria-hidden="true"/> Categorias</Link>
      <button className="primary" disabled={busy} onClick={()=>{
        done(false)
        run(reserve,r=>focus({id:'',reference:r.reference!,name:null,description:null,price:null,
          categoryId:null,image:null,includeDescription:false,status:'ACTIVE'}))
      }}><Plus aria-hidden="true"/> Novo produto</button>
    </div></div>
    <p>A ordem das peças aqui define a ordem na vitrine.</p>
    {saved?<div role="status" className="saved">Produto salvo.</div>:notice}
    <section>
      {!pieces.length && <div className="empty"><PackageOpen/><h2>Comece com uma foto</h2>
        <p>Adicione sua primeira peça. A referência é gerada automaticamente.</p></div>}
      {pieces.map((p,i)=>{
        const active = p.status==='ACTIVE'
        const act = (op:string)=>{done(false);run(()=>organize('product',p.id,op))}
        return <div key={p.id} className="entry">
          {p.image && <Image src={p.image} alt="" unoptimized width={76} height={76}/>}
          <div><strong>Ref. {p.reference}</strong>{p.name&&<div>{p.name}</div>}
            <small>{p.price===null?'Preço a consultar':currency(Number(p.price))} · {!p.image?'Sem foto':active?'Ativo':'Oculto'}</small>
          </div>
          <fieldset disabled={busy} className="tools" aria-label={p.reference}>
            <Sort i={i} length={pieces.length} run={act}/>
            <button title={active?'Ocultar':'Exibir'} onClick={()=>act(active?'hide':'show')}>{active?<EyeOff/>:<Eye/>}</button>
            <button onClick={()=>focus(p)}><Pencil/> Editar</button>
          </fieldset>
        </div>
      })}
    </section>
  </main>
}
