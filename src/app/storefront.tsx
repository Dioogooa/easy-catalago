'use client'

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { AnimatePresence, LazyMotion, domAnimation, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { Plus, Minus, X, Trash2, Copy, Check, ShoppingBag } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import Image from 'next/image'
import { z } from 'zod'
import { cartEntry, type CartEntry, type Snapshot } from '@/lib/order'
import type { Theme, Category, Piece } from '@/lib/catalog'
import { buildWhatsAppMessage, buildWhatsAppUrl, orderItem, itemLabel, currency, summary } from '@/lib/whatsapp'
import { Shopfront } from './shopfront'
import { ProductGallery } from './product-photo'
import { MotionDialogSurface } from './motion-dialog-surface'
import { activity, checkOrder, contactNumber } from './order-actions'
import './order.css'

type Props = {
  storeId: string
  slug: string
  name: string
  theme: Theme
  categories: Category[]
  initial: Snapshot
}

type CatalogOverlay = { kind: 'gallery'; piece: Piece } | { kind: 'review'; fromGallery?: boolean }

const stored = z.object({ session: z.uuid(), items: z.array(cartEntry).max(200) })
function loadCart(key: string) {
  try {
    return stored.parse(JSON.parse(sessionStorage.getItem(key) ?? 'null'))
  } catch {
    return { session: crypto.randomUUID(), items: [] as CartEntry[] }
  }
}

const subscribe = () => () => {}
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
  const [copied, markCopied] = useState(false)
  const [busy, setBusy] = useState(false)
  const checking = useRef(false)
  const storefront = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const dialogCard = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [overlay,setOverlay] = useState<CatalogOverlay>()
  const [closing,setClosing] = useState(false)
  const [sheet,setSheet] = useState(false)
  const reducedMotion = useReducedMotion()
  const gallery = overlay?.kind === 'gallery' ? overlay.piece : undefined
  const overlayKind = overlay?.kind
  const { contact, pieces, versions } = snapshot

  useEffect(() => {
    try { sessionStorage.setItem(key, JSON.stringify({ session, items: entries })) }
    catch { /* Browsers may restrict storage. The current page retains the selection. */ }
  }, [key, session, entries])

  useEffect(() => {
    void activity(slug, session).catch(() => {})
  }, [slug, session])

  useLayoutEffect(() => {
    const modal = dialog.current
    if (!modal || !overlayKind) return
    if (!modal.open) modal.showModal()
    dialogCard.current?.scrollTo(0,0)
    closeButton.current?.focus({ preventScroll:true })
  },[overlayKind])

  useEffect(() => {
    const card = dialogCard.current
    if (notice && !busy && overlayKind === 'review' && card) card.scrollTo(0,card.scrollHeight)
  }, [notice, busy, overlayKind])

  const rows = entries.map(entry => ({ ...entry, piece: pieces.find(p => p.id === entry.id) }))
  const unavailable = rows.some(row => !row.piece)
  const lines = rows.flatMap(({ piece, quantity }) => piece ? [orderItem(piece, quantity)] : [])
  const units = rows.reduce((sum, row) => sum + row.quantity, 0)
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
    setEntries(!quantity ? entries.filter(e => e.id !== item.id) :
      previous ? entries.map(e => e.id === item.id ? entry : e) : [...entries, entry])
    report('')
    markCopied(false)
  }

  function counter(piece: Piece) {
    const quantity = entries.find(e => e.id === piece.id)?.quantity ?? 0
    const label = itemLabel(piece)
    if (!quantity) return <button className="add" disabled={busy || entries.length >= 200}
      aria-label={'Adicionar ' + label} onClick={() => update(piece, 1)}><Plus/> Adicionar</button>
    return <div className="stepper">
      <button disabled={busy} aria-label={'Diminuir ' + label} onClick={() => update(piece, quantity-1)}><Minus/></button>
      <output>{quantity}</output>
      <button disabled={busy || quantity >= 999} aria-label={'Adicionar ' + label}
        onClick={() => update(piece, quantity+1)}><Plus/></button>
    </div>
  }

  function clearCart() {
    setEntries([])
    comment('')
    report('')
    setChanged(false)
    markCopied(false)
  }

  async function proceed(open: boolean) {
    if (checking.current) return
    checking.current = true
    setBusy(true)
    report('Conferindo o pedido…')
    try {
      const selection = entries.map(e => ({ ...e, version: versions[e.id] ?? '' }))
      const result = await checkOrder(slug, session, selection, open)
      if (result.status === 'changed') {
        setChanged(true)
        dialogCard.current?.scrollTo(0, 0)
        refresh(result.snapshot)
        markCopied(false)
        report('')
      } else if (result.status !== 'ok') {
        report('Pedido indisponível. Sua seleção foi mantida. Tente novamente mais tarde.')
      } else if (open) {
        setChanged(false)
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
      checking.current = false
      setBusy(false)
    }
  }

  async function openContact() {
    setBusy(true)
    try {
      const number = await contactNumber(slug)
      if (number === contact.whatsappNumber) location.assign('https://wa.me/'+number)
      else alert('Contato alterado ou indisponível. Atualize a vitrine.')
    } catch {
      alert('Confira a conexão e tente novamente.')
    } finally { setBusy(false) }
  }

  function openOverlay(next: CatalogOverlay, opener: HTMLButtonElement) {
    if (busy || overlay || dialog.current?.open) return
    trigger.current = opener
    opener.focus({ preventScroll:true })
    setSheet(window.matchMedia('(max-width:780px)').matches)
    setOverlay(next)
  }

  function closeOverlay() {
    if (!busy && !checking.current) setClosing(true)
  }

  function finishClosing() {
    dialog.current?.close()
    setOverlay(undefined)
    setClosing(false)
    const opener = trigger.current
    if (opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll:true })
    else storefront.current?.focus({ preventScroll:true })
  }

  const filled = theme.design.cards === 'filled'
  const galleryStyle = {
    background: filled ? theme.primaryColor : theme.backgroundColor,
    color: filled ? theme.backgroundColor : theme.textColor,
    '--tone': filled ? theme.backgroundColor : theme.primaryColor,
    '--button-ink': filled ? theme.primaryColor : theme.backgroundColor,
  } as CSSProperties
  const handoff = overlay?.kind === 'review' && overlay.fromGallery && !reducedMotion

  return <div className="orders" ref={storefront} tabIndex={-1} style={{ background: theme.backgroundColor }}>
    <Shopfront name={name} theme={theme} pieces={pieces} categories={categories}
      contact={contact} controls={counter} onOpenGallery={(piece,opener) => openOverlay({kind:'gallery',piece},opener)} contactAction={
        <button className="contact-button order-motion" disabled={busy} onClick={openContact}>
          <FaWhatsapp aria-hidden="true"/> Falar com a loja
        </button>
      }/>
    <div className="order-actions">
      {units === 0 && <button className="chat order-motion" aria-label="Falar com a loja no WhatsApp" disabled={busy}
        onClick={openContact}><FaWhatsapp aria-hidden="true"/></button>}
    {units > 0 && <div className="order-bar">
      <div><b><ShoppingBag/> {units} {units === 1 ? 'item' : 'itens'}</b>
        <small>{unavailable ? 'Revise a seleção' : summary(lines)}</small></div>
      <div className="order-buttons">
        <button className="clear-cart order-motion" aria-label="Limpar carrinho" disabled={busy} onClick={clearCart}>
          <Trash2 aria-hidden="true"/> Limpar
        </button>
        <button className="send order-motion" disabled={busy} onClick={event => openOverlay({kind:'review'},event.currentTarget)}>
          <FaWhatsapp aria-hidden="true"/> Ver pedido
        </button>
      </div>
    </div>}
    </div>
    <dialog ref={dialog} className="motion-dialog storefront-dialog" aria-labelledby={gallery ? undefined : 'catalog-dialog-title'}
      aria-label={gallery ? itemLabel(gallery) : undefined}
      onCancel={event => { event.preventDefault(); closeOverlay() }}
      onKeyDown={event => { if (closing && event.key==='Tab') event.preventDefault() }}>
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence onExitComplete={finishClosing}>
          {overlay && !closing && <MotionDialogSurface sheet={sheet} cardRef={dialogCard}
            className={gallery ? 'gallery' : 'order-review'} style={gallery ? galleryStyle : undefined}>
            <div className="catalog-dialog-header">
              <h2 id="catalog-dialog-title">{gallery ? gallery.name || 'Ref. ' + gallery.reference : 'Revise seu pedido'}</h2>
              <button ref={closeButton} type="button" disabled={busy} aria-label={gallery ? 'Fechar detalhes' : 'Voltar à vitrine'}
                onClick={closeOverlay}><X aria-hidden="true"/></button>
            </div>
            {gallery ? <ProductGallery piece={gallery} onReviewOrder={units > 0
              ? () => setOverlay({kind:'review',fromGallery:true}) : undefined}>
              {counter(gallery)}
            </ProductGallery> : <m.div className="review-content" initial={handoff ? {y:12,opacity:.65} : false}
              animate={{y:0,opacity:1}} transition={{duration:.18,ease:[.23,1,.32,1]}}>
              {changed && <div className="order-notice" role="status">
                A loja atualizou o pedido. Confira as peças, os preços e o número antes de continuar.
              </div>}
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
              <div className="order-notice" role="status">{notice}</div>
            </m.div>}
          </MotionDialogSurface>}
        </AnimatePresence>
      </LazyMotion>
    </dialog>
  </div>
}
