import { createHash } from 'node:crypto'
import { prisma } from '@/lib/db/prisma'
import { include, view } from './shop'
import { subscription } from './subscription'

export function digest(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}

export async function publicShop(slug: string) {
  const store = await prisma.store.findUnique({
    where: { slug, publication: 'PUBLISHED' }, include,
  })
  if (!store || subscription(store).expired) return null
  const { verified, connected, name, theme, visible, categories, contact } = view(store)
  if (!verified || !connected) return null

  const versions = Object.fromEntries(visible.map(piece => [piece.id, digest([piece, contact])]))
  return {
    id: store.id, ownerId: store.ownerId, name, theme,
    categories: store.settings?.showCategories ? categories.filter(c => visible.some(p => p.categoryId === c.id)) : [],
    snapshot: { pieces: visible, contact, versions },
  }
}
