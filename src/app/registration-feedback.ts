'use client'

type Delivery = 'sent' | 'unavailable'
type Feedback = { id: string; delivery: Delivery }

// A full reload or another tab has no pending feedback.
let pending: Feedback | undefined

export function prepareRegistrationFeedback(feedback: Feedback) {
  pending = feedback
  window.setTimeout(() => {
    if (pending === feedback) pending = undefined
  }, 120_000)
}

export function claimRegistrationFeedback(id: string | undefined) {
  const feedback = pending
  pending = undefined
  return id && feedback?.id === id ? feedback.delivery : undefined
}

export function registrationEmailMessage(delivery: Delivery) {
  return delivery === 'sent'
    ? 'Enviamos um link para confirmar seu e-mail. Confira também a caixa de spam.'
    : 'Não conseguimos enviar o e-mail de confirmação. Você pode pedir outro link no painel.'
}
