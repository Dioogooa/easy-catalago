'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { buildWhatsAppMessage, currency } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'
import styles from './example.module.css'

const initial = [1, 0]
const emptyMessage = 'Adicione uma peça para montar o pedido.'

export function Example({ onSelection }: { onSelection: (shirt: boolean) => void }) {
  const [counts, setCounts] = useState(initial)
  const preview = useRef<HTMLDivElement>(null)
  const previous = useRef(initial)
  const selected = exampleShop.items.map((item, index) => ({
    reference: item.ref, name: item.name, price: item.cents / 100, quantity: counts[index] ?? 0,
  })).filter(item => item.quantity)
  const hasShirt = Boolean(counts[0])
  useLayoutEffect(() => {
    onSelection(hasShirt)
  }, [hasShirt, onSelection])

  const message = selected.length ? buildWhatsAppMessage({
    phoneNumber: '', greeting: 'Olá! Gostaria de pedir', items: selected,
    closing: 'Pode confirmar a disponibilidade?',
  }) : emptyMessage

  function adjust(index: number, delta: number) {
    setCounts(current => current.map((count, position) => position === index
      ? Math.max(0, Math.min(99, count + delta)) : count))
  }

  useLayoutEffect(() => {
    const element = preview.current!
    const before = previous.current
    previous.current = counts
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    if (before === counts || reduced.matches) return
    const change = counts.filter(Boolean).length - before.filter(Boolean).length
    const distance = window.innerWidth < 768 ? 14 : window.innerWidth < 1024 ? 20 : 26
    const animation = element.animate([
      { opacity: .55, transform: 'translateX(' + (change > 0 ? distance : change < 0 ? -12 : 0) + 'px)' },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: change > 0 ? 260 : change < 0 ? 200 : 160, easing: 'cubic-bezier(.23,1,.32,1)' })
    const cancel = () => animation.cancel()
    reduced.addEventListener('change', cancel)
    return () => {
      reduced.removeEventListener('change', cancel)
      cancel()
    }
  }, [counts])

  return <div className={styles.sheet}>
    <h2 id="home-example-title" tabIndex={-1}>Prévia do pedido</h2>
    <div className={styles.mast}>
      <span className={styles.slot} aria-hidden="true"/>
      <h3>{exampleShop.name}</h3>
    </div>
    <ul role="list">
      {exampleShop.items.map((item, index) => (
        <li key={item.ref}>
          <div>
            <b>{item.name}</b>
            <small>#{item.ref} · {currency(item.cents / 100)}</small>
          </div>
          <div className={styles.counter} role="group" aria-label={'Quantidade de ' + item.name}>
            <button type="button" aria-label={'Remover ' + item.name} disabled={!counts[index]}
              onClick={() => adjust(index, -1)}>−</button>
            <span>{counts[index]}</span>
            <button type="button" aria-label={'Adicionar ' + item.name} disabled={counts[index] === 99}
              onClick={() => adjust(index, 1)}>+</button>
          </div>
        </li>
      ))}
    </ul>
    <div className={styles.message}>
      <div ref={preview} role="status" aria-live="polite" aria-atomic="true">{message}</div>
    </div>
    <p>Seu cliente confirma o envio no WhatsApp. Você combina o pagamento e confirma a venda.</p>
    <button type="button" className={styles.reset} onClick={() => setCounts(initial)}>
      <RotateCcw size={15} aria-hidden="true"/> Restaurar pedido
    </button>
  </div>
}
