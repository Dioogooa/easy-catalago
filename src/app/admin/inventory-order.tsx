'use client'

import { useId, useLayoutEffect, useRef, useState } from 'react'
import { usePanelReducedMotion } from './panel-motion-preference'
import { useAnimate } from 'motion/react-mini'
import Image from 'next/image'
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDown, ArrowUp, ArrowUpToLine, GripVertical, ImageOff } from 'lucide-react'
import type { Piece } from '@/lib/catalog'

type OrderProps = {
  pieces: Piece[]
  busy: boolean
  category?: boolean
  save: (previous: string[], ordered: string[]) => void
  cancel: () => void
}

export function InventoryOrder({pieces, busy, category, save, cancel}: OrderProps) {
  const contextId = useId()
  const reducedMotion = usePanelReducedMotion()
  const [list,animate] = useAnimate<HTMLOListElement>()
  const positions = useRef<Map<HTMLElement,number> | undefined>(undefined)
  const settling = useRef<ReturnType<typeof animate>[]>([])
  const [previous] = useState(()=>pieces.map(piece=>piece.id))
  const [ordered, setOrdered] = useState(previous)
  const [announcement, setAnnouncement] = useState('')
  const byId = new Map(pieces.map(piece=>[piece.id, piece]))
  const sensors = useSensors(
    useSensor(PointerSensor, {activationConstraint:{distance:6}}),
    useSensor(KeyboardSensor, {coordinateGetter:sortableKeyboardCoordinates})
  )
  const valid = previous.length === pieces.length && previous.every(id=>byId.has(id))

  useLayoutEffect(()=>{
    const before = positions.current
    positions.current = undefined
    if (!before && !reducedMotion) return
    settling.current.forEach(animation=>animation.cancel())
    settling.current = []
    if (!before || reducedMotion) return

    const offsets = Array.from(before,([row,top])=>({row,delta:top-row.getBoundingClientRect().top}))
    settling.current = offsets.filter(({delta})=>Math.abs(delta)>1).map(({row,delta})=>
      animate(row,{transform:[`translateY(${delta}px)`,'none']},{duration:.22,ease:[.23,1,.32,1]}))
  },[animate,ordered,reducedMotion])

  function move(from: number, to: number) {
    if (busy || !valid || from < 0 || to < 0 || to >= ordered.length || from === to) return
    const source = ordered[from]
    const piece = source ? byId.get(source) : undefined
    if (!piece) return
    if (!reducedMotion && list.current) {
      const affected = Array.from(list.current.children).slice(Math.min(from,to),Math.max(from,to)+1)
      const rows = affected.map(item=>item.firstElementChild).filter(row=>row instanceof HTMLElement)
      positions.current = new Map(rows.map(row=>[row,row.getBoundingClientRect().top]))
    }
    setOrdered(arrayMove(ordered, from, to))
    setAnnouncement(`${piece.name || piece.reference} movido para a posição ${to + 1}.`)
  }

  function drop({active, over}: DragEndEvent) {
    if (over) move(ordered.indexOf(String(active.id)), ordered.indexOf(String(over.id)))
  }

  return <>
    <p>{category ? 'Esta ordem define como as peças aparecem nesta categoria na vitrine.' :
      'Esta ordem define como os produtos aparecem na vitrine. A lista inclui todas as peças, inclusive as ocultas.'}</p>
    <div className="bar inventory-mode-actions">
      <button className="primary" type="button" disabled={busy || !valid || ordered.every((id,i)=>id===previous[i])}
        onClick={()=>save(previous,ordered)}>Salvar ordem</button>
      <button className="outline" type="button" disabled={busy} onClick={cancel}>Cancelar</button>
    </div>
    {!valid && <p role="status">A lista mudou. Cancele e abra a organização novamente.</p>}
    <span className="inventory-sr-only" role="status">{announcement}</span>
    <section className="inventory-list" aria-label="Ordem dos produtos">
      <DndContext id={contextId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={drop}
        onDragStart={()=>{ settling.current.forEach(animation=>animation.cancel()); settling.current = [] }}
        accessibility={{
          screenReaderInstructions:{draggable:'Pressione Espaço para pegar a peça. Use as setas para mover, Espaço para soltar e Escape para cancelar.'},
          announcements:{onDragStart:()=> 'Peça selecionada para mover.', onDragOver:()=>undefined,
            onDragEnd:()=>undefined, onDragCancel:()=> 'Movimento cancelado.'}
        }}>
        <SortableContext items={ordered} strategy={verticalListSortingStrategy}>
          <ol ref={list}>{ordered.map((id,index)=>{
            const piece = byId.get(id)
            return piece && <OrderRow key={id} piece={piece} busy={busy || !valid} index={index}
              reducedMotion={reducedMotion} last={index===ordered.length-1} move={to=>move(index,to)}/>
          })}</ol>
        </SortableContext>
      </DndContext>
    </section>
  </>
}

function OrderRow({piece, busy, index, last, move, reducedMotion}: {
  piece: Piece; busy: boolean; index: number; last: boolean; move: (to: number) => void; reducedMotion: boolean
}) {
  const {attributes,listeners,setNodeRef,setActivatorNodeRef,transform,transition,isDragging,isSorting} =
    useSortable({id:piece.id,disabled:busy,animateLayoutChanges:()=>false})
  const name = piece.name?.trim() || `Peça ${piece.reference}`
  return <li ref={setNodeRef} className="inventory-sort-item" data-dragging={isDragging}
    style={{transform:isSorting ? CSS.Transform.toString(transform) : undefined,
      transition:isSorting && !reducedMotion ? transition : undefined}}>
    <div className="inventory-row inventory-order-row">
      <button type="button" className="inventory-grip" ref={setActivatorNodeRef} {...attributes} {...listeners}
        disabled={busy} aria-label={`Arrastar ${name}`}><GripVertical aria-hidden="true"/></button>
      <div className="inventory-thumb">
        {piece.image ? <Image src={piece.image} alt="" width={60} height={60} unoptimized/> : <ImageOff aria-hidden="true"/>}
      </div>
      <div className="inventory-info"><h2>{name}</h2><span className="inventory-meta">Posição {index+1}</span></div>
      <div className="inventory-actions" role="group" aria-label={`Mover ${name}`}>
        <button type="button" disabled={busy || index===0} aria-label="Mover para o início" title="Mover para o início"
          onClick={()=>move(0)}><ArrowUpToLine aria-hidden="true"/></button>
        <button type="button" disabled={busy || index===0} aria-label="Mover para cima" title="Mover para cima"
          onClick={()=>move(index-1)}><ArrowUp aria-hidden="true"/></button>
        <button type="button" disabled={busy || last} aria-label="Mover para baixo" title="Mover para baixo"
          onClick={()=>move(index+1)}><ArrowDown aria-hidden="true"/></button>
      </div>
    </div>
  </li>
}
