'use server'

import { registerSchema } from '@/lib/validations/auth.schema'
import { readProfile } from '@/lib/validations/profile'
import { registerUser } from '../services/register.user'
import { issue } from '../services/links'

export type RegisterActionState = {
  status: 'idle' | 'success' | 'error'
  message: string
  fieldErrors?: Record<string, string[] | undefined>
  emailDelivery?: 'sent' | 'unavailable'
  access?: 'signed-in' | 'sign-in-required'
  registrationId?: string
}

export async function registerUserAction(
  _previous: RegisterActionState, form: FormData,
): Promise<RegisterActionState> {
  const fields = registerSchema.safeParse(Object.fromEntries(form))
  const profile = readProfile(form)
  if (!fields.success || !profile.success) return {
    status:'error',message:'Confira os campos destacados.',
    fieldErrors:{...fields.error?.flatten().fieldErrors,...profile.error?.flatten().fieldErrors},
  }
  let result
  try {
    result = await registerUser({...fields.data,profile:profile.data})
  } catch {
    return {status:'error',message:'Não foi possível criar a loja. Tente novamente.'}
  }
  if (!result.success) return {
    status:'error',message:'Este e-mail já está cadastrado.',
    fieldErrors:{email:['Entre na sua conta ou use outro e-mail.']},
  }

  const {user} = result.data
  const delivery = await issue(user.id,'VERIFY',user.email,0).catch(() => 'failed')
  return {status:'success',message:'Loja criada.',emailDelivery:delivery === 'sent' ? 'sent' : 'unavailable'}
}
