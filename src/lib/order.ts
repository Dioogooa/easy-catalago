import { z } from 'zod'
import type { Contact, Piece } from './catalog'

export type Snapshot = {
  pieces: Piece[]
  contact: Contact
  versions: Record<string, string>
}

export const cartEntry = z.object({
  id: z.string().min(1).max(128),
  quantity: z.number().int().min(1).max(999),
  reference: z.string().min(1).max(128),
})

export const checkout = z.array(cartEntry.extend({ version: z.string().max(64) }))
  .min(1).max(200).refine(items => new Set(items.map(item => item.id)).size === items.length)

export type CartEntry = z.infer<typeof cartEntry>
