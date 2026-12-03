import { createTransport } from 'nodemailer'
import type { LinkKind } from '@prisma/client'

export async function sendLink(to: string, kind: LinkKind, token: string) {
  const prod = process.env.NODE_ENV === 'production'
  const base = new URL(process.env.AUTH_URL || 'http://localhost:3000')
  const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env
  if (prod && (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !MAIL_FROM || base.protocol !== 'https:')) {
    throw new Error('Configuração de e-mail incompleta')
  }
  const port = Number(process.env.SMTP_PORT || (prod ? 587 : 1026))
  const transport = createTransport({
    host: SMTP_HOST || '127.0.0.1', port, secure: port === 465, requireTLS: prod && port !== 465,
    auth: SMTP_USER ? {user: SMTP_USER, pass: SMTP_PASSWORD} : undefined,
    connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 10000,
  })
  const reset = kind === 'RESET'
  const subject = reset ? 'Redefina sua senha' : kind === 'CHANGE' ? 'Confirme seu novo e-mail' : 'Confirme seu e-mail'
  const path = reset ? '/redefinir-senha' : '/confirmar-email'
  await transport.sendMail({
    from: MAIL_FROM || 'Easy Catálogo <lojas@example.test>', to,
    subject: subject + ' · Easy Catálogo',
    text: subject + ' pelo link abaixo. Ele vale por ' + (reset ? '30 minutos' : '24 horas') +
      '.\n\n' + base.origin + path + '#' + token + '\n\nSe você não pediu esta ação, ignore a mensagem.',
  })
}
