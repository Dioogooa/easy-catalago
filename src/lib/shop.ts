import { designSchema } from './design'
import type { Prisma } from '@prisma/client'
import { isValidPhoneNumber } from 'libphonenumber-js/max'
import { fallback, palette, type Piece } from './catalog'
import { subscription } from './subscription'

const orderBy = [{position:'asc'},{id:'asc'}] satisfies Prisma.ProductOrderByWithRelationInput[]
export const include = {
  settings:true, owner:{select:{emailVerified:true}},
  products:{orderBy}, categories:{orderBy}, assets:{select:{key:true}},
} satisfies Prisma.StoreInclude
type Shop = Prisma.StoreGetPayload<{include:typeof include}>

export function hasPublicShowcase(store: Pick<Shop,'publication'|'firstPublishedAt'|'paidUntil'>,
  {verified,connected}:Pick<ReturnType<typeof view>,'verified'|'connected'>) {
  return store.publication==='PUBLISHED' && verified && connected && !subscription(store).expired
}

export const validPhone = (digits:string) => /^[1-9]\d{7,14}$/.test(digits) && isValidPhoneNumber('+'+digits)

export function view(store:Shop) {
  const s = store.settings
  const colors = palette.safeParse(s)
  const keys = new Set(store.assets.map(a=>a.key))
  function url(key?:string|null) {
    if (!key) return null
    if (keys.has(key)) return '/api/imagens/'+key
    if (key==='demo.svg') return '/demo.svg'
    if (key.startsWith(store.id+'/') && /^[\w/-]+\.(webp|png|jpe?g)$/i.test(key))
      return process.env.NEXT_PUBLIC_STORAGE_URL+'/'+key
    return null
  }
  const bannerImage = url(s?.heroImageKey)
  const showHero = s?.showHero ?? true
  const theme = {
    design: designSchema.safeParse(s?.design).data ?? designSchema.parse({}),
    pro: !!store.paidUntil && store.paidUntil.getTime() > Date.now(),
    platform: new URL(process.env.AUTH_URL || 'http://localhost:3000').origin,
    ...(colors.success?colors.data:fallback),layout:s?.layout??'GRID',
    logo:url(store.logoKey),banner:showHero?bannerImage:null,
    heroTitle:s?.heroTitle??'',heroDescription:s?.heroDescription??'',
  }
  const contact = {
    whatsappNumber:s?.whatsappNumber??'',whatsappGreeting:s?.whatsappGreeting??'',
    whatsappClosing:s?.whatsappClosing??'',
  }
  const categories = store.categories.filter(c=>c.status==='ACTIVE').map(({id,name})=>({id,name}))
  const ids = new Set(categories.map(c=>c.id))
  const pieces:Piece[] = store.products.map(p=>({
    id:p.id,reference:p.reference,status:p.status,name:p.name,price:p.price?.toFixed(2)??null,
    gallery: p.galleryKeys.filter(key => keys.has(key)).map(key => '/api/imagens/' + key),
    description:p.description,includeDescription:p.includeDescription,image:url(p.imageKey),
    categoryId:p.categoryId && ids.has(p.categoryId)?p.categoryId:null,
  }))
  const visible = pieces.filter(p=>p.status==='ACTIVE' && p.image)
  const verified = !!store.owner.emailVerified
  const connected = validPhone(contact.whatsappNumber)
  const ready = verified && connected && visible.length>0
  return {name:store.name,theme,bannerImage,showHero,contact,categories,pieces,visible,verified,connected,ready}
}
