import { randomUUID } from 'node:crypto'
import { expect, it } from 'vitest'
import { prisma } from '@/lib/db/prisma'
import { metrics } from '@/lib/metrics'
import { subscription, day } from '@/lib/subscription'

it('encerra no instante exato e respeita o prazo maior', () => {
  const store = { firstPublishedAt: new Date(0), paidUntil: new Date(day) }
  expect(subscription(store, 30 * day - 1).remaining).toBe(1)
  expect(subscription(store, 30 * day).expired).toBe(true)
  expect(subscription({ ...store, paidUntil: new Date(45 * day) }, 30 * day).remaining).toBe(15)
  expect(subscription({ firstPublishedAt: null, paidUntil: null }).end).toBeNull()
})

it('cruza visitas e cliques da mesma loja e período pelo calendário de Brasília', async () => {
  const ids: string[] = []
  async function create() {
    const user = await prisma.user.create({ data: {
      name: 'Teste', email: randomUUID() + '@example.com',
      store: { create: { name: 'Teste', slug: randomUUID() } },
    }, include: { store: true } })
    ids.push(user.id)
    return user.store!.id
  }
  try {
    const storeId = await create()
    const other = await create()
    const now = new Date('2026-12-04T15:00:00Z')
    const row = { storeId, createdAt: now, sessionId: 'a' }
    await prisma.catalogEvent.createMany({ data: [
      { ...row, eventType: 'CATALOG_VIEW' },
      { ...row, eventType: 'CATALOG_VIEW', createdAt: new Date(now.getTime() - day) },
      { ...row, eventType: 'WHATSAPP_REDIRECT' },
      { ...row, eventType: 'WHATSAPP_REDIRECT' },
      { ...row, eventType: 'ADD_TO_CART' },
      { ...row, sessionId: 'b', eventType: 'CATALOG_VIEW', createdAt: new Date('2026-12-04T02:59:59Z') },
      { ...row, sessionId: 'b', eventType: 'WHATSAPP_REDIRECT' },
      { ...row, sessionId: 'c', eventType: 'CATALOG_VIEW', createdAt: new Date('2026-12-04T03:00:00Z') },
      { ...row, storeId: other, sessionId: 'c', eventType: 'WHATSAPP_REDIRECT' },
    ] })
    expect(await metrics(storeId, 1, now)).toMatchObject({ visits: 2, carts: 1, clicks: 2, converted: 1 })
    expect(await metrics(storeId, 7, now)).toMatchObject({ visits: 3, carts: 1, clicks: 2, converted: 2 })
    expect(await metrics(other, 7, now)).toMatchObject({ visits: 0, clicks: 1, converted: 0 })
  } finally {
    await prisma.user.deleteMany({ where: { id: { in: ids } } })
  }
})
