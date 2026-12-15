'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { recover, confirm, type Outcome } from './links'

const messages = {
  idle:'',
  'recovery-requested':'Se houver uma conta com esse e-mail, você receberá um link válido por 30 minutos. Confira o spam ou tente novamente em um minuto.',
  'invalid-link':'Link inválido, vencido ou já utilizado. Solicite outro link.',
  'email-verified':'E-mail confirmado. Você já pode acessar sua loja.',
  'email-changed':'E-mail alterado. Entre novamente com o novo e-mail.',
  'password-reset':'Senha atualizada. Entre com a nova senha.',
}

export function LinkForm({mode}:{mode:'request'|'reset'|'confirm'}) {
  const [values,set] = useState<Record<string,string>>({})
  const nextLink = useRef<HTMLAnchorElement>(null)
  const fields = useRef<Record<string,HTMLInputElement | null>>({})
  const [state,action,pending] = useActionState(async (old:Outcome,form:FormData)=>{
    if (mode==='request') return recover(old,form)
    form.set('token',location.hash.slice(1))
    const result = await confirm(mode==='reset',form)
    if (result.status === 'email-verified' || result.status === 'email-changed' || result.status === 'password-reset') {
      history.replaceState(history.state,'',location.pathname)
      set({})
    }
    return result
  },{status:'idle'})
  const completed = state.status === 'email-verified' || state.status === 'email-changed' || state.status === 'password-reset'
  const message = state.status === 'invalid-input' ? state.message : messages[state.status]
  const error = state.status === 'invalid-input' || state.status === 'invalid-link'
  useEffect(() => {
    if (completed) nextLink.current?.focus()
    else if (state.status === 'invalid-input') fields.current[state.field]?.focus()
  }, [completed, state])
  const title = {request:'Recuperar senha',reset:'Definir nova senha',confirm:'Confirmar e-mail'}[mode]
  function field(name:string,label:string) {
    const email = name==='email'
    return <div><label htmlFor={name}>{label}</label>
      <input id={name} name={name} required type={email?'email':'password'}
        ref={input => { fields.current[name] = input }}
        aria-invalid={state.status === 'invalid-input' && state.field === name}
        aria-describedby={state.status === 'invalid-input' && state.field === name ? 'link-feedback' : undefined}
        autoComplete={email?'email':'new-password'} value={values[name]??''}
        onChange={e=>set({...values,[name]:e.target.value})}/></div>
  }
  return <div className="sheet">
    <h1>{title}</h1>
    {!completed && <form action={action}>
      {mode==='request' && <><p>Informe o e-mail da sua conta de lojista.</p>{field('email','E-mail')}</>}
      {mode==='confirm' && <p>Confirme apenas se você criou a loja ou pediu a alteração do e-mail.</p>}
      {mode==='reset' && <>{field('password','Nova senha')}{field('confirmPassword','Confirmar senha')}
        <small>Use 8 a 64 caracteres com maiúscula, minúscula, número e símbolo.</small></>}
      <button className="primary" disabled={pending}>{pending?'Aguarde…':mode==='request'?'Enviar link':title}</button>
    </form>}
    <div role="status">
      {message && <p id="link-feedback" className={error?'switch error':'switch'}>{message}</p>}
    </div>
    {state.status === 'invalid-link' && <p className="switch">
      <Link href={mode==='reset'?'/recuperar-senha':'/admin'}>{mode==='reset'?'Pedir novo link':'Reenviar pelo painel'}</Link>
    </p>}
    <p className="switch"><Link ref={nextLink} href={state.status === 'email-verified'?'/admin':'/login'}>{state.status === 'email-verified'?'Acessar minha loja':completed?'Entrar novamente':'Voltar para entrar'}</Link></p>
  </div>
}
