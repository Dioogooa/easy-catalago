import { z } from 'zod'

export const designSchema = z.object({
  logoAlign: z.enum(['left','center']).default('left'),
  align: z.enum(['left','center','right']).default('left'),
  titleSize: z.coerce.number().int().min(20).max(52).default(32),
  bodySize: z.coerce.number().int().min(14).max(24).default(16),
  cards: z.enum(['clear','filled']).default('clear'),
  filters: z.enum(['clear','filled']).default('clear'),
  heroBackground: z.string().regex(/^#[a-f0-9]{6}$/i).optional(),
})

export type Design = z.infer<typeof designSchema>
