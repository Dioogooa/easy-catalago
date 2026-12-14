'use client'

import { Check, CircleAlert } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition, type ReactNode, type Ref } from 'react'
import './settings-feedback.css'

export const verifySavedSettings = 'Não recebemos a resposta. Abra o painel em outra aba para conferir o que foi salvo antes de reenviar.'

export function SettingsFeedback({ busy, pending, result, children, id, refreshButton }: {
  busy?: boolean
  pending?: string
  result?: { ok?: boolean; message: string; refreshNeeded?: boolean }
  children?: ReactNode
  id?: string
  refreshButton?: Ref<HTMLButtonElement>
}) {
  const router = useRouter()
  const [refreshing, refresh] = useTransition()
  const message = busy ? pending : result?.message
  const tone = busy || !message ? undefined : result?.ok ? 'success' : 'error'

  return <div className="settings-feedback" data-tone={tone}>
    <div role="status" id={id} className="settings-feedback-message">
      {tone === 'success' && <span className="settings-feedback-check"><Check aria-hidden="true"/></span>}
      {tone === 'error' && <CircleAlert aria-hidden="true"/>}
      {message && <span>{message}</span>}
    </div>
    {!busy && result?.refreshNeeded && <div className="settings-feedback-recovery">
      <p>A atualização da página ficou pendente. Atualize para conferir as alterações.</p>
      <button ref={refreshButton} type="button" className="outline" disabled={refreshing} onClick={()=>refresh(()=>router.refresh())}>
        {refreshing ? 'Atualizando…' : 'Atualizar página'}
      </button>
    </div>}
    {children}
  </div>
}
