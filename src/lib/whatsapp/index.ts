import type { Contact, Piece } from '@/lib/catalog'

export interface WhatsAppItem {
  name?:string|null
  reference?:string
  description?:string|null
  quantity:number
  price:number|null
}

export interface WhatsAppMessageOptions {
  phoneNumber:string
  greeting?:string
  items:WhatsAppItem[]
  observation?:string
  closing?:string
}

export const currency = (value:number) =>
  value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})

export function orderItem(piece:Pick<Piece,'name'|'reference'|'price'|'includeDescription'|'description'>,quantity=1):WhatsAppItem {
  return {name:piece.name, reference:piece.reference, quantity,
    price:piece.price===null?null:Number(piece.price),
    description:piece.includeDescription?piece.description:null}
}

export function preview(contact:Contact,item:WhatsAppItem) {
  return buildWhatsAppMessage({phoneNumber:contact.whatsappNumber,greeting:contact.whatsappGreeting,
    closing:contact.whatsappClosing,items:[item]})
}

export function buildWhatsAppMessage({greeting,items,observation,closing}:WhatsAppMessageOptions) {
  let cents = 0, known = 0
  const lines = items.map(item=>{
    const label = [item.reference,item.name?.trim()].filter(Boolean).join(' · ')
    let price = 'Preço a consultar'
    if (item.price !== null) {
      known++
      const value = Math.round(item.price*100)*item.quantity
      cents += value
      price = currency(value/100)
    }
    return [item.quantity+'x — '+label+' · '+price,item.description?.trim()].filter(Boolean).join('\n')
  })
  return [greeting?.trim(),lines.join('\n'),observation?.trim() && 'Observação: '+observation.trim(),
    known ? (known===items.length?'Total estimado: ':'Subtotal dos itens com preço: ')+currency(cents/100) : '',
    known<items.length?'Pode confirmar os valores pendentes?':'',closing?.trim()].filter(Boolean).join('\n\n')
}

export function buildWhatsAppUrl(phoneNumber:string,message:string) {
  return 'https://wa.me/'+phoneNumber.replace(/\D/g,'')+'?text='+encodeURIComponent(message)
}
