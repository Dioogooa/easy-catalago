'use server'

import { registerSchema } from '@/lib/validations/auth.schema'
import { readProfile } from '@/lib/validations/profile'
import { registerUser } from '../services/register.user'
import { issue } from '../services/links'

export type RegisterActionState = {
  status: 'idle' | 'success' | 'error'
  message: string
  fieldErrors?: Record<string, string[] | undefined>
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
  try {
    const result = await registerUser({...fields.data,profile:profile.data})
    if (!result.success) return {
      status:'error',message:'Este e-mail já está cadastrado.',
      fieldErrors:{email:['Entre na sua conta ou use outro e-mail.']},
    }
    const {user} = result.data
    await issue(user.id,'VERIFY',user.email,0)
    return {status:'success',message:'Loja criada.'}
  } catch {
    return {status:'error',message:'Não foi possível criar a loja. Tente novamente.'}
  }
}
