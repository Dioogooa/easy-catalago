'use server'

import { z } from 'zod'
import { auth } from '@/auth'
import { publicShop } from '@/lib/public-shop'
import { track } from '@/lib/metrics'
import { checkout } from '@/lib/order'

const context = z.object({ slug: z.string().min(1).max(256), session: z.uuid() })

export async function activity(slug: string, session: string, productId?: string) {
  if (!context.safeParse({ slug, session }).success) return
  const shop = await publicShop(slug)
  if (!shop || (await auth())?.user?.id === shop.ownerId) return
  if (productId && !shop.snapshot.pieces.some(p => p.id === productId)) return
  await track(shop.id, session, productId ? 'ADD_TO_CART' : 'CATALOG_VIEW')
}

export async function checkOrder(slug: string, session: string, input: unknown, open: boolean) {
  const entries = checkout.safeParse(input)
  if (!context.safeParse({ slug, session }).success || !entries.success || typeof open !== 'boolean') {
    return { status: 'invalid' } as const
  }
  const shop = await publicShop(slug)
  if (!shop) return { status: 'closed' } as const
  const { snapshot } = shop
  if (entries.data.some(item => !item.version || snapshot.versions[item.id] !== item.version ||
    !snapshot.pieces.some(p => p.id === item.id && p.reference === item.reference))) {
    return { status: 'changed', snapshot } as const
  }
  if (open && (await auth())?.user?.id !== shop.ownerId) {
    await track(shop.id, session, 'WHATSAPP_REDIRECT')
  }
  return { status: 'ok' } as const
}

export async function contactNumber(slug: string) {
  if (!context.shape.slug.safeParse(slug).success) return null
  return (await publicShop(slug))?.snapshot.contact.whatsappNumber ?? null
}
