import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

async function confirm() {
  const [slug, until] = process.argv.slice(2)
  if (!slug || !until || !z.iso.datetime({ offset: true }).safeParse(until).success) {
    throw new Error('Informe o endereço e o vencimento ISO 8601 com fuso.')
  }
  const paidUntil = new Date(until)
  if (paidUntil.getTime() <= Date.now()) throw new Error('Informe uma data futura.')
  const result = await prisma.store.updateMany({
    where: { slug, firstPublishedAt: { not: null }, OR: [{ paidUntil: null }, { paidUntil: { lte: paidUntil } }] },
    data: { paidUntil },
  })
  if (!result.count) throw new Error('Confira a loja, a primeira publicação e o vencimento anterior.')
  console.log('Assinatura confirmada.')
}

confirm().catch(error => {
  console.error(error.constructor === Error ? error.message : 'Falha ao confirmar a assinatura.')
  process.exitCode = 1
}).finally(() => prisma.$disconnect())
