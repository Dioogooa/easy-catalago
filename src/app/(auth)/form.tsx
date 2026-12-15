'use client'

import { useActionState, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ProfileFields } from '../profile-fields'
import { registerSchema } from '@/lib/validations/auth.schema'
import type { RegisterActionState } from '@/modules/auth/actions/register.user'
import Link from 'next/link'
import { suggestAddress } from '@/lib/store-address'
import { enter, hasRegistrationSession } from './actions'
import { prepareRegistrationFeedback, registrationEmailMessage } from '../registration-feedback'

const empty = { storeName: '', name: '', email: '', password: '', confirmPassword: '' }

export default function AccessForm({ register = false }) {
  const router = useRouter()
  const submitting = useRef(false)
  const confirmation = useRef<HTMLHeadingElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const accessFields = useRef<HTMLDivElement>(null)
  const profileFields = useRef<HTMLFieldSetElement>(null)
  const previousStep = useRef(false)
  const [values, set] = useState(empty)
  const [visible, show] = useState(false)
  const [second,step] = useState(false)
  const [profileErrors, setProfileErrors] = useState<RegisterActionState['fieldErrors']>()
  const [local,errors] = useState<RegisterActionState>()
  const [result,action,pending] = useActionState(async (previous:RegisterActionState, form:FormData) => {
    if (previous.status === 'success') return previous
    try {
      let response = register
        ? await enter(true,previous,form).catch((): RegisterActionState => ({
          status:'error',
          message:'Não foi possível confirmar o cadastro. Tente entrar com seu e-mail e sua senha antes de enviar novamente.',
        }))
        : await enter(false,previous,form)
      errors(undefined)
      if (register) {
        setProfileErrors(Object.fromEntries(
          Object.entries(response.fieldErrors ?? {}).filter(([name]) => !(name in empty)),
        ))
      }
      if (register && Object.keys(response.fieldErrors ?? {}).some(key => key in empty)) step(false)
      if (register && response.status === 'success') {
        if (response.registrationId && response.emailDelivery) {
          try {
            if (await hasRegistrationSession(response.registrationId)) {
              prepareRegistrationFeedback({ id: response.registrationId, delivery: response.emailDelivery })
              router.replace('/admin')
            } else {
              response = { ...response, access:'sign-in-required', registrationId:undefined }
            }
          } catch {
            // Keep the confirmation and its access link if the transition cannot start.
          }
        }
        set(empty)
      }
      return response
    } finally {
      submitting.current = false
    }
  }, {status:'idle',message:''})
  useEffect(() => {
    if (result.status === 'success') confirmation.current?.focus()
  }, [result.status])
  useLayoutEffect(() => {
    if (previousStep.current === second) return
    previousStep.current = second
    heading.current?.focus()

    const fields = second ? profileFields.current : accessFields.current
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!fields || preference.matches) return

    const animation = fields.animate(
      [{ transform: second ? 'translateX(6px)' : 'translateX(-6px)' }, { transform: 'translateX(0)' }],
      { duration: 120, easing: 'ease-out' },
    )
    function cancelIfReduced(event: MediaQueryListEvent) {
      if (event.matches) animation.cancel()
    }
    preference.addEventListener('change', cancelIfReduced)
    return () => {
      preference.removeEventListener('change', cancelIfReduced)
      animation.cancel()
    }
  }, [second])
  const state = local ?? result
  if (register && result.status === 'success' && result.emailDelivery) {
    const signedIn = result.access === 'signed-in'
    return <div className="sheet">
      <h1 ref={confirmation} tabIndex={-1}>Sua loja foi criada</h1>
      <p>A loja está em rascunho.</p>
      <p role="status">{registrationEmailMessage(result.emailDelivery)}</p>
      {!signedIn && <p>Entre com o e-mail e a senha que você acabou de cadastrar.</p>}
      <Link className="primary registration-access" href={signedIn ? '/admin' : '/login'}>
        {signedIn ? 'Acessar minha loja' : 'Entrar'}
      </Link>
    </div>
  }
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
    {register && <small className="step">Etapa {second ? 2 : 1} de 2 · {second ? 'Titular' : 'Loja e acesso'}</small>}
    <h1 ref={heading} tabIndex={-1}>{second ? 'Dados privados' : register ? 'Crie sua loja' : 'Entre na sua loja'}</h1>
    <p hidden={second}>{register ? 'Seu cadastro cria uma loja em rascunho.' : 'Use o e-mail e a senha da sua conta de lojista.'}</p>
    <form action={action} onSubmit={e=>{
      if (!register || second) {
        if (submitting.current || pending) e.preventDefault()
        submitting.current = true
        return
      }
      e.preventDefault()
      const valid = registerSchema.safeParse(values)
      if (!valid.success) {
        errors({status:'error',message:'Confira os campos destacados.',fieldErrors:valid.error.flatten().fieldErrors})
        return
      }
      errors({status:'idle',message:''})
      step(true)
    }}>
      <div ref={accessFields} className="fields" hidden={second}>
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
      {!register && <Link href="/recuperar-senha">Esqueci minha senha</Link>}
      </div>
      {register && <fieldset ref={profileFields} hidden={!second} disabled={!second} onChange={event => {
        const target = event.target
        if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return
        const name = target.name === 'noNumber' ? 'number' : target.name
        if (profileErrors?.[name]) setProfileErrors({ ...profileErrors, [name]: undefined })
      }}><ProfileFields errors={profileErrors}/></fieldset>}
      {state.message && <p role="alert" className="error">{state.message}</p>}
      <button className="primary" disabled={pending}>{pending ? 'Aguarde…' : register ? second ? 'Criar minha loja' : 'Continuar' : 'Entrar'} <span aria-hidden="true">→</span></button>
      {second && <button type="button" disabled={pending} onClick={()=>step(false)}>← Voltar à loja e acesso</button>}
    </form>
    <p className="switch">{register ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'} <Link href={register ? '/login' : '/cadastro'}>{register ? 'Entrar' : 'Criar minha loja'}</Link></p>
  </div>
}
