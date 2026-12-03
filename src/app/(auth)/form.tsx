'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { suggestAddress } from '@/lib/store-address'
import { enter } from './actions'

const empty = { storeName: '', name: '', email: '', password: '', confirmPassword: '' }

export default function AccessForm({ register = false }) {
  const [values, set] = useState(empty)
  const [visible, show] = useState(false)
  const [state, action, pending] = useActionState(enter.bind(null, register), { status: 'idle', message: '' })
  function field(name: keyof typeof empty, label: string, hint: string, auto: string) {
    const password = auto.endsWith('password')
    const error = state.fieldErrors?.[name]?.[0]
    return <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="input">
        <input id={name} name={name} required autoComplete={auto} placeholder={hint}
          type={password && !visible ? 'password' : name === 'email' ? 'email' : 'text'}
          value={values[name]} onChange={e => set({...values, [name]: e.target.value})}
          aria-invalid={!!error} aria-describedby={error ? name+'-error' : password && register ? 'rules' : undefined}/>
        {name === 'password' && <button type="button" className="eye" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => show(!visible)}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M2 12Q12 -2 22 12Q12 26 2 12Z"/><circle cx="12" cy="12" r="3"/>{visible && <path d="M3 3L21 21"/>}
          </svg>
        </button>}
      </div>
      {error && <small id={name+'-error'} className="error">{error}</small>}
    </div>
  }
  return <div className="sheet">
    <h1>{register ? 'Crie sua loja' : 'Entre na sua loja'}</h1>
    <p>{register ? 'Ao criar sua conta, você ganha uma loja em rascunho.' : 'Use o e-mail e a senha da sua conta de lojista.'}</p>
    <form action={action}>
      {register && <>
        <div>{field('storeName','Nome da loja','Ex. Ateliê Aurora','organization')}
          <small>Link sugerido <strong>/{values.storeName ? suggestAddress(values.storeName) : 'sua-loja'}</strong> · Ajustável no painel</small></div>
        {field('name','Seu nome completo','Nome e sobrenome','name')}
      </>}
      {field('email','E-mail','voce@exemplo.com','email')}
      <div><div className="pair">
        {field('password','Senha',register ? 'Crie uma senha' : 'Sua senha', register ? 'new-password' : 'current-password')}
        {register && field('confirmPassword','Confirmar senha','Repita a senha','new-password')}
      </div>
      {register && <small id="rules">Use 8 a 64 caracteres com maiúscula, minúscula, número e símbolo.</small>}</div>
      {state.message && <p role="alert" className="error">{state.message}</p>}
      <button className="primary" disabled={pending}>{pending ? 'Aguarde…' : register ? 'Criar minha loja' : 'Entrar'} <span aria-hidden="true">→</span></button>
    </form>
    <p className="switch">{register ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'} <Link href={register ? '/login' : '/cadastro'}>{register ? 'Entrar' : 'Criar minha loja'}</Link></p>
  </div>
}
