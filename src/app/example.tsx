'use client'

import { useState } from 'react'
import Image from 'next/image'
import { buildWhatsAppMessage } from '@/lib/whatsapp'

const items = [
  {name:'Camiseta Maré',ref:'P1001',cents:5990,img:'/demo.svg'},
  {name:'Bolsa Sol',ref:'P1002',cents:7900,img:'/bolsa.svg'},
]

export function Example() {
  const [counts,set] = useState([1,0])
  const selected = items.map((item,index)=>({
    name:item.ref+' · '+item.name,price:item.cents/100,quantity:counts[index] ?? 0,
  })).filter(item=>item.quantity)
  const message = buildWhatsAppMessage({
    phoneNumber:'',greeting:'Olá! Gostaria de pedir',items:selected,
    total:items.reduce((sum,item,index)=>sum+item.cents*(counts[index] ?? 0),0)/100,
    closing:'Pode confirmar a disponibilidade?',
  })
  return <div className="example">
    <div><h3>Ateliê Aurora</h3>
      {items.map((item,index)=><div key={item.ref} className="piece">
        <Image src={item.img} alt="" width={80} height={80}/>
        <div><b>{item.name}</b><small>{item.ref} · {(item.cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</small></div>
        <div className="counter">
          <button aria-label={'Remover '+item.name} disabled={!counts[index]}
            onClick={()=>set(counts.map((n,i)=>i===index?n-1:n))}>−</button>
          {counts[index]}
          <button aria-label={'Adicionar '+item.name} disabled={counts[index]===99}
            onClick={()=>set(counts.map((n,i)=>i===index?n+1:n))}>+</button>
        </div>
      </div>)}
    </div>
    <div className="preview"><h3>Prévia do pedido</h3>
      <div aria-live="polite">{selected.length ? message : 'Adicione uma peça para montar o pedido.'}</div>
    </div>
  </div>
}
