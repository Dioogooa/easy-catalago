'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { recover, confirm, type Outcome } from './links'

export function LinkForm({mode}:{mode:'request'|'reset'|'confirm'}) {
  const [values,set] = useState<Record<string,string>>({})
  const [state,action,pending] = useActionState(async (old:Outcome,form:FormData)=>{
    if (mode==='request') return recover(old,form)
    form.set('token',location.hash.slice(1))
    const result = await confirm(mode==='reset',form)
    if (result.done) history.replaceState(history.state,'',location.pathname)
    return result
  },{message:''})
  const title = {request:'Recuperar senha',reset:'Definir nova senha',confirm:'Confirmar e-mail'}[mode]
  function field(name:string,label:string) {
    const email = name==='email'
    return <div><label htmlFor={name}>{label}</label>
      <input id={name} name={name} required type={email?'email':'password'}
        autoComplete={email?'email':'new-password'} value={values[name]??''}
        onChange={e=>set({...values,[name]:e.target.value})}/></div>
  }
  return <div className="sheet">
    <h1>{title}</h1>
    {(!state.done || mode==='request') && <form action={action}>
      {mode==='request' && <><p>Informe o e-mail da sua conta de lojista.</p>{field('email','E-mail')}</>}
      {mode==='confirm' && <p>Confirme apenas se você criou a loja ou pediu a alteração do e-mail.</p>}
      {mode==='reset' && <>{field('password','Nova senha')}{field('confirmPassword','Confirmar senha')}
        <small>Use 8 a 64 caracteres com maiúscula, minúscula, número e símbolo.</small></>}
      <button className="primary" disabled={pending}>{pending?'Aguarde…':mode==='request'?'Enviar link':title}</button>
    </form>}
    {state.message && <p role="status" className={'switch '+(state.done?'':'error')}>{state.message}</p>}
    {state.message && !state.done && mode!=='request' && <p className="switch">
      <Link href={mode==='reset'?'/recuperar-senha':'/admin'}>{mode==='reset'?'Pedir novo link':'Reenviar pelo painel'}</Link>
    </p>}
    <p className="switch"><Link href={mode==='confirm'&&state.done?'/admin':'/login'}>{mode==='confirm'&&state.done?'Acessar minha loja':'Voltar para entrar'}</Link></p>
  </div>
}
