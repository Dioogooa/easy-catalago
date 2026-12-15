'use server'

import { after } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { loginSchema, registerSchema } from '@/lib/validations/auth.schema'
import { consume, issue } from '@/modules/auth/services/links'

export type Outcome =
  | { status:'idle' | 'recovery-requested' | 'invalid-link' | 'email-verified' | 'email-changed' | 'password-reset' }
  | { status:'invalid-input'; field:'email' | 'password' | 'confirmPassword'; message:string }

export async function recover(_old:Outcome,form:FormData):Promise<Outcome> {
  const email = loginSchema.shape.email.safeParse(form.get('email'))
  if (!email.success) return {status:'invalid-input',field:'email',message:'Confira o e-mail.'}
  after(async () => {
    const user = await prisma.user.findUnique({where:{email:email.data}}).catch(()=>null)
    if (user) await issue(user.id,'RESET',user.email,user.sessionVersion)
  })
  return {status:'recovery-requested'}
}

export async function confirm(reset:boolean,form:FormData):Promise<Outcome> {
  let password
  if (reset) {
    const valid = registerSchema.shape.password.safeParse(form.get('password'))
    if (!valid.success) return {status:'invalid-input',field:'password',message:valid.error.issues[0]?.message ?? 'Confira a senha.'}
    if (valid.data !== form.get('confirmPassword')) return {status:'invalid-input',field:'confirmPassword',message:'As senhas não coincidem.'}
    password = valid.data
  }
  const kind = await consume(String(form.get('token')),password)
  switch (kind) {
    case 'VERIFY': return {status:'email-verified'}
    case 'CHANGE': return {status:'email-changed'}
    case 'RESET': return {status:'password-reset'}
    default: return {status:'invalid-link'}
  }
}
