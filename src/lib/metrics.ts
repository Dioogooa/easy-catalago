import { prisma } from '@/lib/db/prisma'
import { day, zone } from './subscription'
import { digest } from './public-shop'

const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: zone })
type Action = 'CATALOG_VIEW' | 'ADD_TO_CART' | 'WHATSAPP_REDIRECT'

export async function track(storeId: string, session: string, action: Action) {
  const sessionId = digest([storeId, session])
  const createdAt = new Date()
  const date = calendar.format(createdAt)
  const types: Action[] = action === 'CATALOG_VIEW' ? [action] : ['CATALOG_VIEW', action]
  await prisma.catalogEvent.createMany({
    data: types.map(eventType => ({
      id: digest([sessionId, date, eventType]), storeId, sessionId, eventType, createdAt,
    })),
    skipDuplicates: true,
  })
}

type Counts = { visits: number; carts: number; clicks: number }

export async function metrics(storeId: string, days: number, now = new Date()) {
  const from = calendar.format(new Date(now.getTime() - (days - 1) * day))
  const [counts] = await prisma.$queryRaw<Counts[]>`
    SELECT count(*)::int AS visits,
           count(*) FILTER (WHERE added)::int AS carts,
           count(*) FILTER (WHERE clicked)::int AS clicks
    FROM (
      SELECT bool_or("eventType" = 'ADD_TO_CART') AS added,
             bool_or("eventType" = 'WHATSAPP_REDIRECT') AS clicked
      FROM catalog_events
      WHERE "storeId" = ${storeId}
        AND "createdAt" >= (${from}::timestamp AT TIME ZONE ${zone} AT TIME ZONE 'UTC')
        AND "createdAt" <= ${now}
      GROUP BY "sessionId"
      HAVING bool_or("eventType" = 'CATALOG_VIEW')
    ) sessions`
  return { ...counts!, from, to: calendar.format(now) }
}
