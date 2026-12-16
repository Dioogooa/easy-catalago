'use client'

import { useId, useLayoutEffect, useRef, type RefObject } from 'react'
import { Trash2 } from 'lucide-react'
import { AnimatePresence, LazyMotion, domAnimation } from 'motion/react'
import { MotionDialogSurface } from '../motion-dialog-surface'
import './delete-confirmation.css'

export type DeleteConfirmationContent = {
  title: string
  description: string
  confirmLabel: string
  sheet: boolean
}

type ConfirmationProps = {
  dialog: RefObject<HTMLDialogElement | null>
  cancel: () => void
  confirm: () => void
}

function ConfirmationCard({ dialog, content, titleId, descriptionId, cancel, confirm }: ConfirmationProps & {
  content: DeleteConfirmationContent
  titleId: string
  descriptionId: string
}) {
  const cancelButton = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    const modal = dialog.current
    if (!modal) return
    if (!modal.open) modal.showModal()
    cancelButton.current?.focus({ preventScroll: true })
  }, [dialog])

  return <MotionDialogSurface sheet={content.sheet} className="delete-confirmation-card">
    <span className="delete-confirmation-icon"><Trash2 size={22} aria-hidden="true"/></span>
    <div className="delete-confirmation-copy">
      <h2 id={titleId}>{content.title}</h2>
      <p id={descriptionId}>{content.description}</p>
    </div>
    <div className="delete-confirmation-actions">
      <button type="button" className="outline" ref={cancelButton} onClick={cancel}>Cancelar</button>
      <button type="button" className="primary delete-confirmation-confirm" onClick={confirm}>{content.confirmLabel}</button>
    </div>
  </MotionDialogSurface>
}

export function DeleteConfirmation({ dialog, content, cancel, confirm, finish }: ConfirmationProps & {
  content?: DeleteConfirmationContent
  finish: () => void
}) {
  const titleId = useId()
  const descriptionId = useId()

  return <dialog ref={dialog} className="motion-dialog" role="alertdialog"
    aria-modal="true" aria-labelledby={titleId} aria-describedby={descriptionId}
    onCancel={event => { event.preventDefault(); cancel() }}
    onKeyDown={event => { if (!content && event.key === 'Tab') event.preventDefault() }}>
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence onExitComplete={finish}>
        {content && <ConfirmationCard dialog={dialog} content={content} titleId={titleId}
          descriptionId={descriptionId} cancel={cancel} confirm={confirm}/>}
      </AnimatePresence>
    </LazyMotion>
  </dialog>
}
