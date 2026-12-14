import { AsyncLocalStorage } from 'node:async_hooks'

export const registrationSession = new AsyncLocalStorage<{ id: string; expiresAt: number; attached: boolean }>()
