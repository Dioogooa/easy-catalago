'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, CheckCircle2, CircleAlert, TriangleAlert, X } from 'lucide-react'
import { AnimatePresence, LazyMotion, domAnimation, useIsPresent, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import styles from './product-save-toast.module.css'

type ToastAction =
  | { label: string; run: () => void; disabled?: boolean }
  | { label: string; href: string }

export type ProductSaveToast = {
  id: number
  tone: 'success' | 'warning' | 'error'
  title: string
  detail: string
}

type Props = {
  toast?: ProductSaveToast
  action?: ToastAction
  persistent: boolean
  dismiss: (id: number, restoreFocus?: boolean) => void
}

const icons = { success: CheckCircle2, warning: TriangleAlert, error: CircleAlert }
const enter = { x: 76, y: 12, scale: 0.94, opacity: 0.22 }
const resting = { x: 0, y: 0, scale: 1, opacity: 1 }
const leave = { x: 96, y: 14, scale: 0.96, opacity: 0 }

function ToastCard({ toast, action, persistent, dismiss }: Props & { toast: ProductSaveToast }) {
  const present = useIsPresent()
  const reducedMotion = useReducedMotion()
  const card = useRef<HTMLElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const { id, tone, title, detail } = toast
  const Icon = icons[tone]

  useEffect(() => {
    if (!present || persistent || hovered || focused) return
    const timeout = window.setTimeout(() => dismiss(id), 6000)
    return () => window.clearTimeout(timeout)
  }, [dismiss, focused, hovered, id, persistent, present])

  return (
    <m.article
      ref={card}
      aria-label={title}
      inert={!present}
      data-tone={tone}
      data-state={present ? 'open' : 'closing'}
      className={styles.card}
      initial={reducedMotion ? false : enter}
      animate={resting}
      exit={reducedMotion ? resting : leave}
      transition={reducedMotion ? { duration: 0 } : present
        ? { type: 'spring', visualDuration: 0.34, bounce: 0.18, opacity: { duration: 0.18 } }
        : { type: 'tween', duration: 0.26, ease: [0.4, 0, 1, 1] }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}
    >
      <span className={styles.icon}><Icon aria-hidden="true" size={22} /></span>
      <div className={styles.content}>
        <strong>{title}</strong>
        <p>{detail}</p>
        {action && ('href' in action
          ? <a className={styles.action} href={action.href} target="_blank" rel="noopener">
            {action.label}<ArrowUpRight size={15} aria-hidden="true" />
          </a>
          : <button type="button" className={styles.action} disabled={action.disabled} onClick={action.run}>{action.label}</button>)}
      </div>
      <button type="button" className={styles.close} aria-label="Fechar notificação"
        onClick={() => dismiss(id, card.current?.contains(document.activeElement))}>
        <X size={18} aria-hidden="true" />
      </button>
    </m.article>
  )
}

export function ProductSaveNotifications({ toast, action, persistent, dismiss }: Props) {
  return <>
    <div className="inventory-sr-only" role="status" aria-atomic="true">
      {toast && <span key={toast.id}>{toast.title} · {toast.detail}</span>}
    </div>
    <div className={styles.viewport}>
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence>
          {toast && <ToastCard key={toast.id} toast={toast} action={action} persistent={persistent} dismiss={dismiss} />}
        </AnimatePresence>
      </LazyMotion>
    </div>
  </>
}
