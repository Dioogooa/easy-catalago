'use client'

import { useActionState, useEffect, useState } from 'react'
import { ProfileFields } from '../profile-fields'
import type { Profile } from '@/lib/validations/profile'
import { resend, updateProfile, changeEmail } from './account'
import { claimRegistrationFeedback, registrationEmailMessage } from '../registration-feedback'

export function RegistrationConfirmation({id}:{id?:string}) {
  const [delivery, setDelivery] = useState<ReturnType<typeof claimRegistrationFeedback>>()
  useEffect(() => {
    const frame = requestAnimationFrame(() => setDelivery(claimRegistrationFeedback(id)))
    function forgetOnRestore(event: PageTransitionEvent) {
      if (event.persisted) setDelivery(undefined)
    }
    const forgetOnHistoryNavigation = () => setDelivery(undefined)
    window.addEventListener('pageshow', forgetOnRestore)
    window.addEventListener('popstate', forgetOnHistoryNavigation)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pageshow', forgetOnRestore)
      window.removeEventListener('popstate', forgetOnHistoryNavigation)
    }
  }, [id])

  return <div role="status" className={delivery ? 'registration-confirmation' : undefined}>
    {delivery && <>
      <h2>Sua loja foi criada</h2>
      <p>A loja está em rascunho.</p>
      <p>{registrationEmailMessage(delivery)}</p>
      {delivery === 'unavailable' && <a href="#confirmacao">Reenviar confirmação</a>}
    </>}
  </div>
}

export function Verification({active}:{active:boolean}) {
  const [message,action,pending] = useActionState(resend,'')
  return <section>
    <h2>Confirme seu e-mail</h2>
    <p>Você pode preparar o rascunho enquanto aguarda.</p>
    <p role="status">{message || (active ? 'Confira o link na caixa de entrada ou no spam.' :
      'Nenhum link ativo. Se o envio falhou ou o link venceu, peça outro.')}</p>
    <form action={action}><button disabled={pending} className="text-button">{pending?'Enviando…':'Reenviar confirmação'}</button></form>
  </section>
}

export function AccountForms({initial,name,email}:{initial:Profile;name:string;email:string}) {
  const [owner,setOwner] = useState(name)
  const [target,setTarget] = useState('')
  const [profile,save,saving] = useActionState(updateProfile,{message:''})
  const [message,change,sending] = useActionState(changeEmail,'')
  return <>
    <section className="settings-flow" aria-labelledby="profile-details-heading">
      <h2 id="profile-details-heading">Dados do titular</h2>
      <form action={save}>
        <div><label htmlFor="name">Seu nome completo</label>
          <input id="name" name="name" required autoComplete="name" value={owner}
            onChange={e=>setOwner(e.target.value)} aria-invalid={!!profile.errors?.name}/>
          {profile.errors?.name && <small className="error">{profile.errors.name[0]}</small>}</div>
        <ProfileFields initial={initial} errors={profile.errors}/>
        <p role="status">{profile.message}</p>
        <button disabled={saving} className="primary">{saving?'Salvando…':'Salvar perfil'}</button>
      </form>
    </section>
    <section className="settings-flow" aria-labelledby="profile-email-heading">
      <h2 id="profile-email-heading">Alterar e-mail</h2>
      <p>Seu acesso continua em <strong>{email}</strong> até você confirmar o novo e-mail. Depois, entre novamente.</p>
      <form action={change}>
        <div><label htmlFor="email">Novo e-mail</label>
          <input id="email" type="email" name="email" required value={target} onChange={e=>setTarget(e.target.value)}/></div>
        <div><label htmlFor="current">Senha atual</label>
          <input id="current" name="password" type="password" required autoComplete="current-password"/></div>
        <p role="status">{message}</p>
        <button disabled={sending} className="primary">{sending?'Enviando…':'Enviar confirmação ao novo e-mail'}</button>
      </form>
    </section>
  </>
}
