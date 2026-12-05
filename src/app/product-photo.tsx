'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { Expand, X } from 'lucide-react'
import type { Piece } from '@/lib/catalog'
import { itemLabel, currency } from '@/lib/whatsapp'
import './gallery.css'

export function ProductPhoto({ piece, children }: { piece: Piece; children?: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [photo, select] = useState<string>()
  const images = [piece.image!, ...piece.gallery ?? []]
  const label = itemLabel(piece)
  return <>
    <button className="cover" aria-label={'Ver detalhes de ' + label} type="button" onClick={() => {
      select(piece.image!)
      dialog.current?.showModal()
    }}>
      <Image unoptimized alt="" src={piece.image!} width={480} height={480}/>
      <span><Expand size={15}/> {images.length > 1 && images.length}</span>
    </button>
    <dialog ref={dialog} className="gallery" aria-label={label} onClose={() => select(undefined)}>
      <header><b>Ref. {piece.reference}</b>
        <button type="button" aria-label="Fechar detalhes" onClick={() => dialog.current?.close()}><X/></button>
      </header>
      {photo && <div className="gallery-body">
        <div>
          <Image className="large" unoptimized alt={label} src={photo} width={900} height={900}/>
          {images.length > 1 && <div className="thumbs">
            {images.map((src,index) => <button key={src} type="button" aria-label={'Foto ' + (index+1)}
              aria-pressed={src===photo} onClick={() => select(src)}>
              <Image unoptimized src={src} alt="" width={64} height={64}/>
            </button>)}
          </div>}
        </div>
        <div>
          <h2>{piece.name || label}</h2>
          <b>{piece.price === null ? 'Preço a consultar' : currency(Number(piece.price))}</b>
          {piece.description && <p>{piece.description}</p>}
          {children}
        </div>
      </div>}
    </dialog>
  </>
}
