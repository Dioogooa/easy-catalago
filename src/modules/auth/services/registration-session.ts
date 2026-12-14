import { AsyncLocalStorage } from 'node:async_hooks'

export const registrationSession = new AsyncLocalStorage<{
  ownerId: string
  id: string
  expiresAt: number
  attached: boolean
}>()

export function isRegistrationOwner(userId: string) {
  const registration = registrationSession.getStore()
  return !registration || registration.ownerId === userId
}
