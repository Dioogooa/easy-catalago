'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { Expand, X } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import type { Piece } from '@/lib/catalog'
import { itemLabel, currency } from '@/lib/whatsapp'
import { dialogExitFinished, syncDialogInteractivity } from './dialog-motion'
import './gallery.css'

export function ProductPhoto({ piece, children, onReviewOrder }: {
  piece: Piece
  children?: React.ReactNode
  onReviewOrder?: (trigger: HTMLButtonElement) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const details = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [photo, select] = useState<string>()
  const images = [piece.image!, ...piece.gallery ?? []]
  const label = itemLabel(piece)

  async function finishClosing(modal: HTMLDialogElement) {
    if (await dialogExitFinished(modal)) select(undefined)
  }

  return <>
    <button ref={trigger} className="cover" aria-label={'Ver detalhes de ' + label} type="button" onClick={event => {
      const modal = dialog.current
      if (!modal || modal.open) return
      select(piece.image!)
      delete modal.dataset.handoff
      event.currentTarget.focus({ preventScroll:true })
      modal.showModal()
      modal.scrollTop = 0
      if (details.current) details.current.scrollTop = 0
    }}>
      <Image unoptimized alt="" src={piece.image!} width={480} height={480}/>
      <span><Expand size={15}/> {images.length > 1 && images.length}</span>
    </button>
    <dialog ref={dialog} className="gallery dialog-motion" aria-label={label}
      onBeforeToggle={syncDialogInteractivity} onClose={event=>void finishClosing(event.currentTarget)}>
      <header>
        <button type="button" aria-label="Fechar detalhes" onClick={() => dialog.current?.close()}><X/></button>
      </header>
      {photo && <div className="gallery-body">
        <Image className="large" unoptimized alt={label} src={photo} width={900} height={900}/>
        {images.length > 1 && <div className="thumbs">
          {images.map((src,index) => <button key={src} type="button" aria-label={'Foto ' + (index+1)}
            aria-pressed={src===photo} onClick={() => select(src)}>
            <Image unoptimized src={src} alt="" width={64} height={64}/>
          </button>)}
        </div>}
        <div ref={details} className="gallery-details">
          <h2>{piece.name || 'Ref. ' + piece.reference}</h2>
          <b>{piece.price === null ? 'Preço a consultar' : currency(Number(piece.price))}</b>
          {piece.description && <p>{piece.description}</p>}
          {children}
        </div>
        {onReviewOrder && <div className="gallery-actions">
          <button className="send order-motion" type="button" onClick={() => {
            const modal = dialog.current
            if (!modal?.open || !trigger.current) return
            modal.dataset.handoff = ''
            modal.close()
            onReviewOrder(trigger.current)
          }}><FaWhatsapp aria-hidden="true"/> Ver pedido</button>
        </div>}
      </div>}
    </dialog>
  </>
}
