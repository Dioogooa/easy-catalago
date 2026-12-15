'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Plus, Minus, X, Trash2, Copy, Check, ShoppingBag } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import Image from 'next/image'
import { z } from 'zod'
import { cartEntry, type CartEntry, type Snapshot } from '@/lib/order'
import type { Theme, Category, Piece } from '@/lib/catalog'
import { buildWhatsAppMessage, buildWhatsAppUrl, orderItem, itemLabel, currency, summary } from '@/lib/whatsapp'
import { Shopfront } from './shopfront'
import { activity, checkOrder, contactNumber } from './order-actions'
import { syncDialogInteractivity } from './dialog-motion'
import './order.css'

type Props = {
  storeId: string
  slug: string
  name: string
  theme: Theme
  categories: Category[]
  initial: Snapshot
}

const stored = z.object({ session: z.uuid(), items: z.array(cartEntry).max(200) })
function loadCart(key: string) {
  try {
    return stored.parse(JSON.parse(sessionStorage.getItem(key) ?? 'null'))
  } catch {
    return { session: crypto.randomUUID(), items: [] as CartEntry[] }
  }
}

const subscribe = () => () => {}
type ContactOrigin = 'header' | 'floating'

export function Storefront(props: Props) {
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false)
  if (!hydrated) return <div><Shopfront {...props} {...props.initial}/></div>
  return <Order {...props}/>
}

function Order({ storeId, slug, initial, theme, categories, name }: Props) {
  const key = 'pedido:' + storeId
  const [{ session, items }] = useState(() => loadCart(key))
  const [entries, setEntries] = useState(items)
  const [snapshot, refresh] = useState(initial)
  const [observation, comment] = useState('')
  const [changed, setChanged] = useState(false)
  const [notice, report] = useState('')
  const [contactNotice, reportContact] = useState<{ origin: ContactOrigin; text: string }>()
  const [announcement, announce] = useState('')
  const cartEdited = useRef(false)
  const [copied, markCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const checking = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const { contact, pieces, versions } = snapshot

  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify({ session, items: entries })) }
    catch { /* Browsers may restrict storage. The current page retains the selection. */ }
  }, [key, session, entries])

  useEffect(() => {
    void activity(slug, session).catch(() => {})
  }, [slug, session])

  useEffect(() => {
    if (notice && !busy && !changed && dialog.current?.open) {
      dialog.current.scrollTo(0, dialog.current.scrollHeight)
    }
  }, [notice, busy, changed])

  const rows = entries.map(entry => ({ ...entry, piece: pieces.find(p => p.id === entry.id) }))
  const unavailable = rows.some(row => !row.piece)
  const lines = rows.flatMap(({ piece, quantity }) => piece ? [orderItem(piece, quantity)] : [])
  const units = rows.reduce((sum, row) => sum + row.quantity, 0)
  const count = units === 1 ? '1 item' : units + ' itens'
  useEffect(() => {
    if (!cartEdited.current) return
    const timer = window.setTimeout(() => {
      announce(units ? count + ' no pedido.' : 'Pedido vazio.')
    }, 350)
    return () => window.clearTimeout(timer)
  }, [count, units])
  const message = buildWhatsAppMessage({
    phoneNumber: contact.whatsappNumber, greeting: contact.whatsappGreeting,
    closing: contact.whatsappClosing, items: lines, observation,
  })
  const link = buildWhatsAppUrl(contact.whatsappNumber, message)
  const long = link.length > 1800

  function update(item: Pick<Piece, 'id' | 'reference'>, quantity: number) {
    const previous = entries.find(entry => entry.id === item.id)
    if (quantity > (previous?.quantity ?? 0)) {
      void activity(slug, session, item.id).catch(() => {})
    }
    const entry = { id: item.id, reference: item.reference, quantity }
    cartEdited.current = true
    setEntries(!quantity ? entries.filter(e => e.id !== item.id) :
      previous ? entries.map(e => e.id === item.id ? entry : e) : [...entries, entry])
    report('')
    markCopied(false)
  }

  function counter(piece: Piece, inGallery = false) {
    const quantity = entries.find(e => e.id === piece.id)?.quantity ?? 0
    const label = itemLabel(piece)
    return <>
      {inGallery && <div className="order-announcement" role="status" aria-atomic="true">{announcement}</div>}
      {!quantity ? <button className="add" disabled={busy || entries.length >= 200}
        aria-label={'Adicionar ' + label} onClick={() => update(piece, 1)}><Plus/> Adicionar</button>
      : <div className="stepper">
        <button disabled={busy} aria-label={'Diminuir ' + label} onClick={() => update(piece, quantity-1)}><Minus/></button>
        <span>{quantity}</span>
        <button disabled={busy || quantity >= 999} aria-label={'Adicionar ' + label}
          onClick={() => update(piece, quantity+1)}><Plus/></button>
      </div>}
    </>
  }

  function clearCart() {
    cartEdited.current = true
    setEntries([])
    comment('')
    report('')
    setChanged(false)
    markCopied(false)
  }

  function beginCheck() {
    if (checking.current) return false
    checking.current = true
    setBusy(true)
    return true
  }

  function endCheck() {
    checking.current = false
    setBusy(false)
  }

  async function proceed(open: boolean) {
    if (!beginCheck()) return
    setChanged(false)
    report('Conferindo o pedido…')
    try {
      const selection = entries.map(e => ({ ...e, version: versions[e.id] ?? '' }))
      const result = await checkOrder(slug, session, selection, open)
      if (result.status === 'changed') {
        setChanged(true)
        dialog.current?.scrollTo(0, 0)
        refresh(result.snapshot)
        markCopied(false)
        report('')
      } else if (result.status !== 'ok') {
        report('Pedido indisponível. Sua seleção foi mantida. Tente novamente mais tarde.')
      } else if (open) {
        report('Se a conversa não abrir, copie a mensagem e use o número acima.')
        location.assign(long ? 'https://wa.me/' + contact.whatsappNumber : link)
      } else {
        try {
          await navigator.clipboard.writeText(message)
          markCopied(true)
          report('Mensagem copiada.')
        } catch {
          markCopied(false)
          report('Selecione e copie a mensagem acima. Depois cole na conversa.')
        }
      }
    } catch {
      report('Confira sua conexão e tente novamente.')
    } finally {
      endCheck()
    }
  }

  async function openContact(origin: ContactOrigin) {
    if (!beginCheck()) return
    reportContact(undefined)
    try {
      const number = await contactNumber(slug)
      if (number === contact.whatsappNumber) location.assign('https://wa.me/'+number)
      else reportContact({ origin, text: 'Contato alterado ou indisponível. Atualize a vitrine.' })
    } catch {
      reportContact({ origin, text: 'Confira a conexão e tente novamente.' })
    } finally { endCheck() }
  }

  function openReview(trigger: HTMLButtonElement) {
    const modal = dialog.current
    if (!modal || modal.open) return
    trigger.focus({ preventScroll:true })
    modal.showModal()
  }

  function contactStatus(origin: ContactOrigin) {
    return <div className="contact-notice" role="status" aria-atomic="true">
      {contactNotice?.origin === origin ? contactNotice.text : ''}
    </div>
  }

  return <div className="orders" style={{ background: theme.backgroundColor }}>
    <div className="order-announcement" role="status" aria-atomic="true">{announcement}</div>
    <Shopfront name={name} theme={theme} pieces={pieces} categories={categories}
      contact={contact} controls={counter} onReviewOrder={units > 0 ? openReview : undefined} contactAction={
        <div className="contact-action"><button className="contact-button order-motion" disabled={busy} onClick={() => openContact('header')}>
          <FaWhatsapp aria-hidden="true"/> Falar com a loja
        </button>{contactStatus('header')}</div>
      }/>
    <div className="order-actions">
      {units === 0 && <div className="floating-contact">
        <button className="chat order-motion" aria-label="Falar com a loja no WhatsApp" disabled={busy}
          onClick={() => openContact('floating')}><FaWhatsapp aria-hidden="true"/></button>
        {contactStatus('floating')}
      </div>}
    {units > 0 && <div className="order-bar">
      <div><b><ShoppingBag aria-hidden="true"/> {count}</b>
        <small>{unavailable ? 'Revise a seleção' : summary(lines)}</small></div>
      <div className="order-buttons">
        <button className="clear-cart order-motion" aria-label="Limpar carrinho" disabled={busy} onClick={clearCart}>
          <Trash2 aria-hidden="true"/> Limpar
        </button>
        <button className="send order-motion" onClick={event => openReview(event.currentTarget)}><FaWhatsapp/> Ver pedido</button>
      </div>
    </div>}
    </div>
    <dialog ref={dialog} className="dialog-motion" aria-labelledby="review" onBeforeToggle={syncDialogInteractivity}
      onCancel={e => { if (checking.current) e.preventDefault() }}>
      <header><h2 id="review">Revise seu pedido</h2>
        <button disabled={busy} aria-label="Voltar à vitrine" onClick={() => dialog.current?.close()}><X/></button>
      </header>
      <div className="order-announcement" role="status" aria-atomic="true">{announcement}</div>
      <div className="order-notice" role="status">{changed ?
        'A loja atualizou o pedido. Confira as peças, os preços e o número antes de continuar.' : ''}</div>
      {!entries.length ? <p>Seu pedido está vazio. Volte à vitrine para escolher uma peça.</p> : <>
        <p>{name} · +{contact.whatsappNumber}</p>
        {rows.map(row => <div className="order-row" key={row.id}>
          {row.piece && <Image unoptimized width={68} height={68} src={row.piece.image!} alt=""/>}
          <div><b>{itemLabel(row.piece ?? row)}</b>
            <small>{!row.piece ? 'Indisponível. Remova para continuar.' : row.piece.price === null ?
              'Preço a consultar' : currency(Number(row.piece.price)) + ' por unidade'}</small>
            {row.piece && counter(row.piece)}
          </div>
          <button disabled={busy} aria-label={'Remover ' + row.reference} onClick={() => update(row, 0)}><Trash2/></button>
        </div>)}
        <label>Observação (opcional)
          <textarea maxLength={600} disabled={busy} value={observation} onChange={e => {
            comment(e.target.value)
            markCopied(false)
            report('')
          }}/>
        </label>
        {!unavailable && <>
          <div className="review-text">{message}</div>
          <p>Você confirma o envio no WhatsApp. Combine o pagamento e a confirmação da venda com o lojista.</p>
          {long && <p>Pedido longo. Copie a mensagem e cole na conversa.</p>}
          <button className="copy-order" disabled={busy} onClick={() => proceed(false)}>
            {copied ? <Check/> : <Copy/>} {copied ? 'Copiada' : 'Copiar mensagem'}
          </button>
          <button className="send" disabled={busy} onClick={() => proceed(true)}>
            <FaWhatsapp/> {long ? 'Abrir conversa para colar' : 'Continuar no WhatsApp'}
          </button>
        </>}
      </>}
      <div className="order-notice" role="status">{changed ? '' : notice}</div>
    </dialog>
  </div>
}
