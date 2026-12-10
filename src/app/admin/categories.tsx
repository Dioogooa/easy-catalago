'use client'

import { useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowUp, Pencil, Plus, Tags, Trash2 } from 'lucide-react'
import type { Category } from '@/lib/catalog'
import { useTask } from './controls'
import { category, organize, renameCategory } from './manage'

export function Categories({items,productCounts}: {items:Category[];productCounts:Record<string,number>}) {
  const [editing,setEditing] = useState<string>()
  const {busy,run,notice} = useTask()
  const current = items.find(item=>item.id===editing)

  function open(key?: string) {
    setEditing(key)
    requestAnimationFrame(()=>document.getElementById('categories-heading')?.focus())
  }

  if (current) return <main>
    <button type="button" className="outline" disabled={busy} onClick={()=>open()}><ArrowLeft aria-hidden="true"/> Categorias</button>
    <h1 id="categories-heading" tabIndex={-1}>Editar categoria</h1>
    <section>
      <form onSubmit={event=>{
        event.preventDefault()
        const name = new FormData(event.currentTarget).get('name')
        run(()=>renameCategory(current.id,name))
      }}>
        <label>Nome da categoria<input name="name" defaultValue={current.name} required maxLength={120}/></label>
        <button className="primary" disabled={busy}>Salvar categoria</button>
      </form>
      {notice}
    </section>
  </main>

  return <main>
    <h1 id="categories-heading" tabIndex={-1}>Categorias</h1>
    <section aria-label="Criar categoria">
      <form onSubmit={event=>{
        event.preventDefault()
        const form = event.currentTarget
        run(()=>category(new FormData(form)),()=>form.reset())
      }}>
        <label>Nome da categoria<input name="name" required maxLength={120} placeholder="Ex. Acessórios"/></label>
        <button className="primary" disabled={busy}><Plus aria-hidden="true"/> Criar categoria</button>
      </form>
    </section>
    {notice}
    <section className="inventory-list" aria-label="Lista de categorias">
      {items.length===0 ? <div className="empty"><p>Nenhuma categoria cadastrada.</p></div> :
        <ul>{items.map((item,index)=>{
          const count = productCounts[item.id] ?? 0
          const act = (operation:string)=>run(()=>organize('category',item.id,operation))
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
                onClick={()=>{if(window.confirm('Excluir esta categoria? Os produtos ficarão sem categoria.')) act('remove')}}>
                <Trash2 aria-hidden="true"/>
              </button>
            </div>
          </li>
        })}</ul>}
    </section>
  </main>
}
