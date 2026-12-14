'use server'

import { auth, signIn } from '@/auth'
import { AuthError } from 'next-auth'
import { registerUserAction, type RegisterActionState } from '@/modules/auth/actions/register.user'

export async function hasRegistrationSession(id: string): Promise<boolean> {
  if (typeof id !== 'string' || id.length !== 36) return false
  const session = await auth()
  return Boolean(session?.user?.id && session.registrationId === id)
}

export async function enter(register: boolean, previous: RegisterActionState, form: FormData): Promise<RegisterActionState> {
  if (register) return registerUserAction(previous, form)

  const credentials = { email: form.get('email'), password: form.get('password'), redirectTo: '/admin' }
  try {
    await signIn('credentials', credentials)
  } catch (error) {
    if (!(error instanceof AuthError)) throw error
    return { status: 'error', message: error.type === 'CredentialsSignin' ?
      'Confira o e-mail e a senha.' : 'Tente entrar novamente em instantes.' }
  }
  return previous
}
