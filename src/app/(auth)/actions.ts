'use server'

import { signIn } from '@/auth'
import { AuthError } from 'next-auth'
import { registerUserAction, type RegisterActionState } from '@/modules/auth/actions/register.user'

export async function enter(register: boolean, previous: RegisterActionState, form: FormData): Promise<RegisterActionState> {
  if (register) {
    const result = await registerUserAction(previous, form)
    if (result.status !== 'success') return result
  }
  try {
    await signIn('credentials', {
      email: form.get('email'), password: form.get('password'), redirectTo: '/admin',
    })
  } catch (error) {
    if (!(error instanceof AuthError)) throw error
    return { status: 'error', message: register ? 'Loja criada. Use Entrar para acessar.' :
      error.type === 'CredentialsSignin' ? 'Confira o e-mail e a senha.' : 'Tente entrar novamente em instantes.' }
  }
  return previous
}
