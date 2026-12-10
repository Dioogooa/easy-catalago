import { z } from 'zod'

export const amount = z.string().trim().regex(/^$|^\d{1,8}([,.]\d{1,2})?$/, 'Use um preço como 29,90, sem separador de milhar.')
  .transform(s => s ? s.replace(',','.') : null)

export function contrast(a:string,b:string) {
  const luminance = (hex:string) => [0.2126,0.7152,0.0722].reduce((sum,w,i)=>{
    const c = parseInt(hex.slice(1+i*2,3+i*2),16)/255
    return sum + w*(c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4)
  },0)
  const x = luminance(a), y = luminance(b)
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)
}

const color = z.string().regex(/^#[a-f0-9]{6}$/i)
export const palette = z.object({primaryColor:color,backgroundColor:color,textColor:color})
  .refine(c => [c.primaryColor,c.textColor].every(v=>contrast(c.backgroundColor,v)>=4.5),
    'Aumente o contraste do texto e do destaque com o fundo.')
export const fallback = {primaryColor:'#124e57',backgroundColor:'#faf7f2',textColor:'#1d2930'}

export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

export type Piece = {
  gallery?: string[]
  id:string; reference:string; name:string|null; price:string|null; description:string|null
  image:string|null; categoryId:string|null; includeDescription:boolean; status:string
}
export type Category = { id:string; name:string }
export type Theme = typeof fallback & {
  design: import('./design').Design
  pro: boolean
  platform: string
  layout:string; heroTitle:string; heroDescription:string; logo:string|null; banner:string|null
}
export type Contact = { whatsappNumber:string; whatsappGreeting:string; whatsappClosing:string }
