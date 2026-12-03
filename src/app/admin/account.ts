'use server'

import { compare } from 'bcryptjs'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { auth } from '@/auth'
import { prisma } from '@/lib/db/prisma'
import { issue } from '@/modules/auth/services/links'
import { seal } from '@/modules/auth/services/profile'
import { fullName, readProfile } from '@/lib/validations/profile'
import { loginSchema } from '@/lib/validations/auth.schema'

async function current() {
  const id = (await auth())?.user?.id
  if (!id) redirect('/login')
  return prisma.user.findUniqueOrThrow({where:{id}})
}

const messages = {
  sent:'Confira a caixa de entrada e o spam. O link vale por 24 horas.',
  failed:'Não conseguimos enviar o link. Tente novamente em um minuto.',
  wait:'Aguarde um minuto entre envios.',
  invalid:'Atualize o painel e confira seu e-mail.',
}

export async function resend() {
  const user = await current()
  const result = await issue(user.id,'VERIFY',user.email,user.sessionVersion)
  revalidatePath('/admin')
  return messages[result]
}

export async function changeEmail(_old:string,form:FormData) {
  const user = await current()
  const input = loginSchema.safeParse(Object.fromEntries(form))
  if (!input.success || !user.passwordHash || !await compare(input.data.password,user.passwordHash)) {
    return 'Confira a senha atual e o novo e-mail.'
  }
  const target = input.data.email
  if (await prisma.user.findUnique({where:{email:target},select:{id:true}})) return 'Escolha outro e-mail.'
  return messages[await issue(user.id,'CHANGE',target,user.sessionVersion)]
}

export type ProfileFeedback = {message:string;errors?:Record<string,string[]|undefined>}

export async function updateProfile(_old:ProfileFeedback,form:FormData):Promise<ProfileFeedback> {
  const user = await current()
  const profile = readProfile(form)
  const name = fullName.safeParse(form.get('name'))
  if (!profile.success || !name.success) return {
    message:'Confira os campos destacados.',
    errors:{...profile.error?.flatten().fieldErrors,name:name.error?.issues.map(i=>i.message)},
  }
  try {
    const data = seal(user.id,profile.data)
    await prisma.user.update({
      where:{id:user.id,sessionVersion:user.sessionVersion},
      data:{name:name.data,profile:{upsert:{create:data,update:data}}},
    })
  } catch {
    return {message:'Não conseguimos salvar. Tente novamente.'}
  }
  revalidatePath('/admin/perfil')
  return {message:'Perfil atualizado.'}
}
