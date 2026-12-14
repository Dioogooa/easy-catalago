import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { claimRegistrationFeedback, prepareRegistrationFeedback } from '@/app/registration-feedback'

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', {setTimeout})
})

afterEach(() => {
  vi.runAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('entrega a confirmação da sessão correspondente uma única vez', () => {
  prepareRegistrationFeedback({id:'sessão inicial',delivery:'sent'})
  expect(claimRegistrationFeedback('sessão inicial')).toBe('sent')
  expect(claimRegistrationFeedback('sessão inicial')).toBeUndefined()
})

it('descarta a confirmação se outra sessão abrir o painel', () => {
  prepareRegistrationFeedback({id:'sessão inicial',delivery:'unavailable'})
  expect(claimRegistrationFeedback('outra sessão')).toBeUndefined()
  expect(claimRegistrationFeedback('sessão inicial')).toBeUndefined()
})

it('descarta a confirmação se a navegação não terminar dentro do prazo', () => {
  prepareRegistrationFeedback({id:'sessão inicial',delivery:'sent'})
  vi.advanceTimersByTime(120_000)
  expect(claimRegistrationFeedback('sessão inicial')).toBeUndefined()
})
