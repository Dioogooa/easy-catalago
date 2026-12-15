'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { ProfileFields } from '../profile-fields'
import type { Profile } from '@/lib/validations/profile'
import { resend, updateProfile, changeEmail, type ChangeEmailFeedback, type EmailFeedback } from './account'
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
  const [delivery,action,pending] = useActionState(resend,'idle' as EmailFeedback)
  return <section>
    <h2>Confirme seu e-mail</h2>
    <p>Você pode preparar o rascunho enquanto aguarda.</p>
    <p role="status">{emailMessages[delivery] || (active ? 'Confira o link na caixa de entrada ou no spam.' :
      'Nenhum link ativo. Se o envio falhou ou o link venceu, peça outro.')}</p>
    <form action={action}><button disabled={pending} className="text-button">{pending?'Enviando…':'Reenviar confirmação'}</button></form>
  </section>
}

const emailMessages = {
  idle:'',
  sent:'Confira a caixa de entrada e o spam. O link vale por 24 horas.',
  failed:'Não conseguimos enviar o link. Tente novamente em um minuto.',
  wait:'Aguarde um minuto entre envios.',
  invalid:'Atualize o painel e confira o estado da confirmação.',
  'invalid-input':'Confira a senha atual e o formato do novo e-mail.',
  'unavailable-email':'Escolha outro e-mail.',
  'pending-confirmation':'Troca pendente. Abra o link na nova caixa de entrada ou no spam em até 24 horas.',
}

const profileMessages = {
  idle:'',
  saved:'Perfil atualizado.',
  failed:'Não conseguimos salvar. Tente novamente.',
  'invalid-input':'Confira os campos destacados.',
}

export function AccountForms({initial,name,email}:{initial:Profile;name:string;email:string}) {
  const [owner,setOwner] = useState(name)
  const [target,setTarget] = useState('')
  const [password,setPassword] = useState('')
  const [profile,save,saving] = useActionState(updateProfile,{status:'idle'})
  const [emailState,change,sending] = useActionState<{status:ChangeEmailFeedback},FormData>(async (old,form) => {
    const result = await changeEmail(old.status,form)
    if (result === 'pending-confirmation') setPassword('')
    return {status:result}
  },{status:'idle'})
  const emailFeedback = emailState.status
  const newEmail = useRef<HTMLInputElement>(null)
  const currentPassword = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (emailState.status === 'invalid-input') currentPassword.current?.focus()
    if (emailState.status === 'unavailable-email') newEmail.current?.focus()
  }, [emailState])
  const profileForm = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (profile.status === 'invalid-input') {
      profileForm.current?.querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')?.focus()
    }
  }, [profile])
  return <>
    <section><h2>Dados do titular</h2>
      <form action={save} ref={profileForm}>
        <div><label htmlFor="name">Seu nome completo</label>
          <input id="name" name="name" required autoComplete="name" value={owner}
            onChange={e=>setOwner(e.target.value)} aria-invalid={!!profile.errors?.name}
            aria-describedby={profile.errors?.name ? 'profile-name-error' : undefined}/>
          {profile.errors?.name && <small id="profile-name-error" className="error">{profile.errors.name[0]}</small>}</div>
        <ProfileFields initial={initial} errors={profile.errors}/>
        <p role="status" className={profile.status === 'failed' || profile.status === 'invalid-input' ? 'error' : undefined}>
          {profileMessages[profile.status]}
        </p>
        <button disabled={saving} className="primary">{saving?'Salvando…':'Salvar perfil'}</button>
      </form>
    </section>
    <section><h2>Alterar e-mail</h2>
      <p>Seu acesso continua em <strong>{email}</strong> até você confirmar o novo e-mail. Depois, entre novamente.</p>
      <form action={change}>
        <div><label htmlFor="email">Novo e-mail</label>
          <input ref={newEmail} id="email" type="email" name="email" required value={target} onChange={e=>setTarget(e.target.value)}
            aria-invalid={emailFeedback === 'unavailable-email'}
            aria-describedby={emailFeedback === 'unavailable-email' ? 'email-feedback' : undefined}/></div>
        <div><label htmlFor="current">Senha atual</label>
          <input ref={currentPassword} id="current" name="password" type="password" required autoComplete="current-password"
            value={password} onChange={e=>setPassword(e.target.value)}
            aria-describedby={emailFeedback === 'invalid-input' ? 'email-feedback' : undefined}/></div>
        <p id="email-feedback" role="status" className={emailFeedback === 'failed' || emailFeedback === 'invalid-input' || emailFeedback === 'unavailable-email' ? 'error' : undefined}>
          {emailMessages[emailFeedback]}
        </p>
        <button disabled={sending} className="primary">{sending?'Enviando…':'Enviar confirmação ao novo e-mail'}</button>
      </form>
    </section>
  </>
}
