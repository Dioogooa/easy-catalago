'use client'

import { useState } from 'react'
import Image from 'next/image'
import { buildWhatsAppMessage, currency } from '@/lib/whatsapp'

import { exampleShop } from './example-catalog'

export function Example() {
  const {items,name} = exampleShop
  const [counts,set] = useState([1,0])
  const selected = items.map((item,index)=>({
    reference:item.ref,name:item.name,price:item.cents/100,quantity:counts[index] ?? 0,
  })).filter(item=>item.quantity)
  const message = buildWhatsAppMessage({
    phoneNumber:'',greeting:'Olá! Gostaria de pedir',items:selected,
    closing:'Pode confirmar a disponibilidade?',
  })
  return <div className="example">
    <div className="example-shop">
      <h3>{name}</h3>
      <ul className="example-pieces">
        {items.map((item,index)=><li key={item.ref} className="piece">
          <Image src={item.img} alt="" width={80} height={80}/>
          <div><b>{item.name}</b><small>{item.ref} · {currency(item.cents/100)}</small></div>
          <div className="counter">
            <button aria-label={'Remover '+item.name} disabled={!counts[index]}
              onClick={()=>set(counts.map((n,i)=>i===index?n-1:n))}>−</button>
            {counts[index]}
            <button aria-label={'Adicionar '+item.name} disabled={counts[index]===99}
              onClick={()=>set(counts.map((n,i)=>i===index?n+1:n))}>+</button>
          </div>
        </li>)}
      </ul>
    </div>
    <div className="preview"><h3>Prévia do pedido</h3>
      <div aria-live="polite">{selected.length ? message : 'Adicione uma peça para montar o pedido.'}</div>
    </div>
  </div>
}
