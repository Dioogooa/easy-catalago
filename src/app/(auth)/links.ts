'use server'

import { after } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { loginSchema, registerSchema } from '@/lib/validations/auth.schema'
import { consume, issue } from '@/modules/auth/services/links'

export type Outcome = { message:string; done?:boolean }

export async function recover(_old:Outcome,form:FormData):Promise<Outcome> {
  const email = loginSchema.shape.email.safeParse(form.get('email'))
  if (!email.success) return {message:'Confira o e-mail.'}
  after(async () => {
    const user = await prisma.user.findUnique({where:{email:email.data}}).catch(()=>null)
    if (user) await issue(user.id,'RESET',user.email,user.sessionVersion)
  })
  return {done:true,message:'Se houver uma conta com esse e-mail, você receberá um link válido por 30 minutos. Confira o spam ou tente novamente em um minuto.'}
}

export async function confirm(reset:boolean,form:FormData):Promise<Outcome> {
  let password
  if (reset) {
    const valid = registerSchema.shape.password.safeParse(form.get('password'))
    if (!valid.success) return {message:valid.error.issues[0]?.message ?? 'Confira a senha.'}
    if (valid.data !== form.get('confirmPassword')) return {message:'As senhas não coincidem.'}
    password = valid.data
  }
  if (!await consume(String(form.get('token')),password)) {
    return {message:'Link inválido, vencido ou já utilizado. Solicite outro link.'}
  }
  return {done:true,message:reset ? 'Senha atualizada. Entre com a nova senha.' : 'E-mail confirmado. Você já pode acessar sua loja.'}
}
