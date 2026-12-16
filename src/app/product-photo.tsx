'use client'

import Image from 'next/image'
import { useState, type ReactNode } from 'react'
import { Expand } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import type { Piece } from '@/lib/catalog'
import { itemLabel, currency } from '@/lib/whatsapp'
import './gallery.css'

export function ProductPhoto({ piece, open }: {
  piece: Piece
  open?: (piece: Piece, trigger: HTMLButtonElement) => void
}) {
  return <button className="cover" aria-label={'Ver detalhes de ' + itemLabel(piece)} type="button"
    disabled={!open} onClick={event => open?.(piece, event.currentTarget)}>
    <Image unoptimized alt="" src={piece.image!} width={480} height={480}/>
    <span><Expand size={15} aria-hidden="true"/> {!!piece.gallery?.length && piece.gallery.length + 1}</span>
  </button>
}

export function ProductGallery({ piece, children, onReviewOrder }: {
  piece: Piece
  children: ReactNode
  onReviewOrder?: () => void
}) {
  const [photo, select] = useState(piece.image!)
  const images = [piece.image!, ...piece.gallery ?? []]
  const label = itemLabel(piece)

  return <div className="gallery-body">
    <Image className="large" unoptimized alt={label} src={photo} width={900} height={900}/>
    {images.length > 1 && <div className="thumbs">
      {images.map((src,index) => <button key={index} type="button" aria-label={'Foto ' + (index+1)}
        aria-pressed={src===photo} onClick={() => select(src)}>
        <Image unoptimized src={src} alt="" width={64} height={64}/>
      </button>)}
    </div>}
    <div className="gallery-details">
      <b>{piece.price === null ? 'Preço a consultar' : currency(Number(piece.price))}</b>
      {piece.description && <p>{piece.description}</p>}
      {children}
    </div>
    {onReviewOrder && <div className="gallery-actions">
      <button className="send order-motion" type="button" onClick={onReviewOrder}>
        <FaWhatsapp aria-hidden="true"/> Ver pedido
      </button>
    </div>}
  </div>
}
