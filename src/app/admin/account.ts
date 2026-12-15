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

type Delivery = Awaited<ReturnType<typeof issue>>
export type EmailFeedback = 'idle' | Delivery
export type ChangeEmailFeedback = Exclude<EmailFeedback,'sent'> | 'pending-confirmation' | 'invalid-input' | 'unavailable-email'

export async function resend(): Promise<EmailFeedback> {
  const user = await current()
  const result = await issue(user.id,'VERIFY',user.email,user.sessionVersion)
  revalidatePath('/admin')
  return result
}

export async function changeEmail(_old:ChangeEmailFeedback,form:FormData): Promise<ChangeEmailFeedback> {
  const user = await current()
  const input = loginSchema.safeParse(Object.fromEntries(form))
  if (!input.success || !user.passwordHash || !await compare(input.data.password,user.passwordHash)) {
    return 'invalid-input'
  }
  const target = input.data.email
  if (await prisma.user.findUnique({where:{email:target},select:{id:true}})) return 'unavailable-email'
  const delivery = await issue(user.id,'CHANGE',target,user.sessionVersion)
  return delivery === 'sent' ? 'pending-confirmation' : delivery
}

export type ProfileFeedback =
  | {status:'idle' | 'saved' | 'failed'; errors?:never}
  | {status:'invalid-input'; errors:Record<string,string[]|undefined>}

export async function updateProfile(_old:ProfileFeedback,form:FormData):Promise<ProfileFeedback> {
  const user = await current()
  const profile = readProfile(form)
  const name = fullName.safeParse(form.get('name'))
  if (!profile.success || !name.success) return {
    status:'invalid-input',
    errors:{...profile.error?.flatten().fieldErrors,name:name.error?.issues.map(i=>i.message)},
  }
  try {
    const data = seal(user.id,profile.data)
    await prisma.user.update({
      where:{id:user.id,sessionVersion:user.sessionVersion},
      data:{name:name.data,profile:{upsert:{create:data,update:data}}},
    })
  } catch {
    return {status:'failed'}
  }
  revalidatePath('/admin/perfil')
  return {status:'saved'}
}
