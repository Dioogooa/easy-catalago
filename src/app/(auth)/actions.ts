'use server'

import { signIn } from '@/auth'
import { AuthError } from 'next-auth'
import { randomUUID } from 'node:crypto'
import { registrationSession } from '@/modules/auth/services/registration-session'
import { registerUserAction, type RegisterActionState } from '@/modules/auth/actions/register.user'

export async function enter(register: boolean, previous: RegisterActionState, form: FormData): Promise<RegisterActionState> {
  const credentials = { email: form.get('email'), password: form.get('password'), redirectTo: '/admin' }
  if (register) {
    // Use the same entries as registerUserAction, including the choice on repeated fields.
    const { email, password } = Object.fromEntries(form)
    const result = await registerUserAction(previous, form)
    if (result.status !== 'success') return result
    try {
      const registration = { id: randomUUID(), expiresAt: Date.now() + 120_000, attached: false }
      const destination: string = await registrationSession.run(registration,
        () => signIn('credentials', { email, password, redirectTo: '/admin', redirect: false }))
      if (new URL(destination).pathname === '/admin') {
        return { ...result, access: 'signed-in', registrationId: registration.attached ? registration.id : undefined }
      }
    } catch {
      // The store transaction is already committed. The merchant can sign in manually.
    }
    return { ...result, access: 'sign-in-required' }
  }
  try {
    await signIn('credentials', credentials)
  } catch (error) {
    if (!(error instanceof AuthError)) throw error
    return { status: 'error', message: error.type === 'CredentialsSignin' ?
      'Confira o e-mail e a senha.' : 'Tente entrar novamente em instantes.' }
  }
  return previous
}
