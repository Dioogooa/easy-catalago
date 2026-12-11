import { z } from 'zod'
import { fallback, palette } from './catalog'

export const starterPalettes = [
  ['Maré',fallback],
  ['Cacau',{primaryColor:'#743d36',backgroundColor:'#fff4eb',textColor:'#382b29'}],
  ['Noite',{primaryColor:'#f8b598',backgroundColor:'#1d2930',textColor:'#ffffff'}],
] as const

export const designSchema = z.object({
  logoAlign: z.enum(['left','center']).default('left'),
  logoSize: z.enum(['small','medium','large']).default('medium'),
  align: z.enum(['left','center','right']).default('left'),
  titleSize: z.coerce.number().int().min(20).max(52).default(32),
  nameSize: z.coerce.number().int().min(14).max(52).optional(),
  bodySize: z.coerce.number().int().min(14).max(24).default(16),
  cards: z.enum(['clear','filled']).default('clear'),
  filters: z.enum(['clear','filled']).default('clear'),
  heroBackground: z.string().regex(/^#[a-f0-9]{6}$/i).optional(),
})

export type Design = z.infer<typeof designSchema>

export function heroNameSize(design: Design, hasTitle: boolean) {
  return design.nameSize ?? (hasTitle ? 16 : design.titleSize)
}
export type Palette = z.infer<typeof palette>
export const favoritePaletteLimit = 3

const savedPalettes = z.object({
  favoritePalettes: z.array(palette).max(favoritePaletteLimit),
})

export function readFavoritePalettes(design: unknown) {
  return savedPalettes.safeParse(design).data?.favoritePalettes ?? []
}

export function paletteKey({primaryColor,backgroundColor,textColor}: Palette) {
  return [primaryColor,backgroundColor,textColor].join(' ').toLowerCase()
}
