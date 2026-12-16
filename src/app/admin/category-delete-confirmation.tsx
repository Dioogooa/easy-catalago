'use client'

import { useLayoutEffect, useRef, type RefObject } from 'react'
import { Trash2 } from 'lucide-react'
import { AnimatePresence, LazyMotion, domAnimation } from 'motion/react'
import { MotionDialogSurface } from './motion-dialog-surface'
import './category-delete-confirmation.css'

export type CategoryDeletion = {
  id: string
  name: string
  productCount: number
  sheet: boolean
}

function ConfirmationCard({ dialog, category, cancel, confirm }: {
  dialog: RefObject<HTMLDialogElement | null>
  category: CategoryDeletion
  cancel: () => void
  confirm: () => void
}) {
  const cancelButton = useRef<HTMLButtonElement>(null)
  const count = category.productCount
  const description = count > 0
    ? count === 1
      ? 'O produto desta categoria ficará sem categoria e continuará na loja.'
      : `Os ${count.toLocaleString('pt-BR')} produtos desta categoria ficarão sem categoria e continuarão na loja.`
    : 'A categoria será removida. Os produtos da loja serão mantidos.'

  useLayoutEffect(() => {
    const modal = dialog.current
    if (!modal) return
    if (!modal.open) modal.showModal()
    cancelButton.current?.focus({ preventScroll: true })
  }, [dialog])

  return <MotionDialogSurface sheet={category.sheet} className="category-delete-card">
    <span className="category-delete-icon"><Trash2 size={22} aria-hidden="true"/></span>
    <div className="category-delete-copy">
      <h2 id="category-delete-title">Excluir “{category.name}”?</h2>
      <p id="category-delete-description">{description}</p>
    </div>
    <div className="category-delete-actions">
      <button type="button" className="outline" ref={cancelButton} onClick={cancel}>Cancelar</button>
      <button type="button" className="primary category-delete-confirm" onClick={confirm}>Excluir categoria</button>
    </div>
  </MotionDialogSurface>
}

export function CategoryDeleteConfirmation({ dialog, category, cancel, confirm, finish }: {
  dialog: RefObject<HTMLDialogElement | null>
  category?: CategoryDeletion
  cancel: () => void
  confirm: () => void
  finish: () => void
}) {
  return <dialog ref={dialog} className="motion-dialog" role="alertdialog"
    aria-modal="true" aria-labelledby="category-delete-title" aria-describedby="category-delete-description"
    onCancel={event => { event.preventDefault(); cancel() }}
    onKeyDown={event => { if (!category && event.key === 'Tab') event.preventDefault() }}>
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence onExitComplete={finish}>
        {category && <ConfirmationCard key={category.id} dialog={dialog} category={category} cancel={cancel} confirm={confirm}/>}
      </AnimatePresence>
    </LazyMotion>
  </dialog>
}
