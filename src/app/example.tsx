'use client'

import { useRef, useState, type MouseEvent } from 'react'
import Image from 'next/image'
import { MessageCircle } from 'lucide-react'
import { buildWhatsAppMessage, currency } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'

export function Example() {
  const { items, name } = exampleShop
  const [counts, setCounts] = useState([1, 0])
  const messageOutline = useRef<HTMLSpanElement>(null)
  const selected = items.map((item, index)=>({
    reference: item.ref, name: item.name, price: item.cents / 100, quantity: counts[index] ?? 0,
  })).filter(item=>item.quantity)
  const message = buildWhatsAppMessage({
    phoneNumber: '', greeting: 'Olá! Gostaria de pedir', items: selected,
    closing: 'Pode confirmar a disponibilidade?',
  })

  function changeCount(index: number, change: number, event: MouseEvent<HTMLButtonElement>) {
    setCounts(current=>current.map((count, position)=>position === index
      ? Math.max(0, Math.min(99, count + change)) : count))

    const outline = messageOutline.current
    if (!outline || event.detail === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    for (const animation of outline.getAnimations()) animation.cancel()
    outline.animate([{ opacity: .8 }, { opacity: 0 }], {
      duration: 220,
      easing: 'cubic-bezier(.23, 1, .32, 1)',
    })
  }

  return <div className="home-example">
    <div className="home-example-shop">
      <h3>{name}</h3>
      <ul className="home-example-pieces" role="list">
        {items.map((item, index)=><li key={item.ref} className="home-piece">
          <Image src={item.img} alt="" width={64} height={64}/>
          <div><b>{item.name}</b><small>{item.ref} · {currency(item.cents / 100)}</small></div>
          <div className="home-counter">
            <button type="button" aria-label={'Remover ' + item.name} disabled={!counts[index]}
              onClick={event=>changeCount(index, -1, event)}>−</button>
            <span>{counts[index]}</span>
            <button type="button" aria-label={'Adicionar ' + item.name} disabled={counts[index] === 99}
              onClick={event=>changeCount(index, 1, event)}>+</button>
          </div>
        </li>)}
      </ul>
    </div>
    <div className="home-preview">
      <h3><MessageCircle size={18} aria-hidden="true"/> Prévia do pedido</h3>
      <div className="home-message">
        <span ref={messageOutline} className="home-message-outline" aria-hidden="true"/>
        <div aria-live="polite" aria-atomic="true">
          {selected.length ? message : 'Adicione uma peça para montar o pedido.'}
        </div>
      </div>
    </div>
  </div>
}
