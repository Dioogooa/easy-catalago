'use server'

import { subscription } from '@/lib/subscription'
import { buildWhatsAppUrl } from '@/lib/whatsapp'
import { currentShop } from './current'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import type { Prisma } from '@prisma/client'
import { auth } from '@/auth'
import { prisma } from '@/lib/db/prisma'
import { designSchema, favoritePaletteLimit, paletteKey, readFavoritePalettes } from '@/lib/design'
import { amount, palette } from '@/lib/catalog'
import { hasPublicShowcase, include, validPhone, view } from '@/lib/shop'
import { image, InputError } from '@/lib/storage/images'
import { revalidateSettings } from './revalidate-settings'

type Tx = Prisma.TransactionClient
type Feedback = {message:string;changed?:number;informative?:boolean}
export type Result = Feedback & {ok:boolean;reference?:string;refreshNeeded?:boolean}
const text = z.string().trim().max(120,'Use até 120 caracteres.')
const long = z.string().trim().max(600,'Use até 600 caracteres.')
const id = z.string().min(1).max(128)
const day = 86400000

function changeStore<T>(owner:string, run:(tx:Tx,storeId:string)=>Promise<T>) {
  return prisma.$transaction(async tx=>{
    const [store] = await tx.$queryRaw<{id:string}[]>`SELECT id FROM stores WHERE "ownerId"=${owner} FOR UPDATE`
    if (!store) throw new InputError('Loja indisponível.')
    return run(tx,store.id)
  },{timeout:15000})
}

function changeError(error:unknown) {
  if (error instanceof InputError) return error.message
  if (error instanceof z.ZodError) return error.issues[0]?.message ?? 'Confira os campos.'
  return 'Não foi possível salvar. Atualize a página e tente novamente.'
}

async function change(run:(tx:Tx,storeId:string)=>Promise<string|Feedback|void>, message=''):Promise<Result> {
  const owner = (await auth())?.user?.id
  if (!owner) redirect('/login')
  try {
    const result = await changeStore(owner,run)
    if (typeof result === 'object') {
      try {
        revalidatePath('/admin','layout')
        return {ok:true,...result}
      } catch {
        return {ok:true,...result,refreshNeeded:true}
      }
    }
    revalidatePath('/admin','layout')
    return {ok:true,message,reference:result||undefined}
  } catch(e) {
    return {ok:false,message:changeError(e)}
  }
}

export async function reserve() {
  return change(async(tx,storeId)=>{
    await tx.reservation.deleteMany({where:{storeId,createdAt:{lt:new Date(Date.now()-day)}}})
    return (await tx.reservation.create({data:{storeId}})).reference
  },'Referência reservada.')
}

async function replace(tx:Tx,storeId:string,form:FormData,field:string,old?:string|null) {
  const file = await image(form.get(field),storeId)
  if (!file && !form.has('remove-'+field)) return old ?? null
  if (file) await tx.asset.create({data:file,select:{key:true}})
  if (old) await tx.asset.deleteMany({where:{storeId,key:old}})
  return file?.key??null
}

type ProductPhoto = 'photo' | 'extra0' | 'extra1' | 'extra2'
export type ProductSave = {
  ok:true; operation:'created'|'updated'; id:string; reference:string; listNeedsRefresh:boolean
}
type ProductFailure = {ok:false; message:string; field?:ProductPhoto|'price'}

class ProductFieldError extends InputError {
  constructor(message:string, readonly field:ProductFailure['field']) {
    super(message)
  }
}

async function replaceProductPhoto(tx:Tx,storeId:string,form:FormData,field:ProductPhoto,old?:string|null) {
  try {
    return await replace(tx,storeId,form,field,old)
  } catch (error) {
    if (error instanceof InputError) throw new ProductFieldError(error.message,field)
    throw error
  }
}

export async function product(form:FormData):Promise<ProductSave|ProductFailure> {
  const owner = (await auth())?.user?.id
  if (!owner) redirect('/login')

  let saved: Omit<ProductSave,'ok'|'listNeedsRefresh'>
  try {
    saved = await changeStore(owner,async(tx,storeId)=>{
      const reference = id.parse(form.get('reference'))
      const existing = form.get('id')
      const old = existing ? await tx.product.findFirstOrThrow({where:{storeId,id:id.parse(existing),reference}}) : null
      if (!old) {
        const used = await tx.reservation.deleteMany({where:{storeId,reference,createdAt:{gt:new Date(Date.now()-day)}}})
        if (!used.count) throw new InputError('Reserva vencida ou utilizada. Abra um novo produto.')
      }
      const categoryId = text.parse(form.get('categoryId')??'')||null
      if (categoryId) await tx.category.findFirstOrThrow({where:{id:categoryId,storeId,status:'ACTIVE'}})
      const price = amount.safeParse(form.get('price')??'')
      if (!price.success) throw new ProductFieldError(changeError(price.error),'price')
      const imageKey = await replaceProductPhoto(tx,storeId,form,'photo',old?.imageKey)
      if (!imageKey) throw new ProductFieldError('Adicione uma foto do produto.','photo')
      const galleryKeys: string[] = []
      for (const [index,field] of (['extra0','extra1','extra2'] as const).entries()) {
        const key = await replaceProductPhoto(tx,storeId,form,field,old?.galleryKeys[index])
        if (key) {
          await tx.asset.findUniqueOrThrow({ where: { storeId, key }, select: { key: true } })
          galleryKeys.push(key)
        }
      }
      const data = {galleryKeys,categoryId,imageKey,price:price.data,
        name:text.parse(form.get('name')??'')||null,description:long.parse(form.get('description')??'')||null,
        includeDescription:form.has('includeDescription')}
      const select = {id:true,reference:true} as const
      if (old) {
        const piece = await tx.product.update({where:{id:old.id,storeId},data,select})
        return {...piece,operation:'updated'}
      }
      const last = await tx.product.aggregate({where:{storeId},_max:{position:true}})
      const piece = await tx.product.create({data:{storeId,reference,...data,position:(last._max.position??-1)+1},select})
      return {...piece,operation:'created'}
    })
  } catch (error) {
    return {ok:false,message:changeError(error),field:error instanceof ProductFieldError ? error.field : undefined}
  }

  try {
    revalidatePath('/admin','layout')
    return {ok:true,...saved,listNeedsRefresh:false}
  } catch {
    return {ok:true,...saved,listNeedsRefresh:true}
  }
}

export async function category(form:FormData) {
  return change(async(tx,storeId)=>{
    const name = text.min(1,'Informe o nome.').parse(form.get('name'))
    const last = await tx.category.aggregate({where:{storeId},_max:{position:true}})
    await tx.category.create({data:{storeId,name,slug:randomUUID(),position:(last._max.position??-1)+1}})
    return {message:'Categoria criada.'}
  })
}

export async function renameCategory(categoryId: string, value: FormDataEntryValue | null) {
  return change(async (tx,storeId)=>{
    const name = text.min(1,'Informe o nome.').parse(value)
    await tx.category.update({where:{id:id.parse(categoryId),storeId,status:'ACTIVE'},data:{name}})
    return {message:'Categoria atualizada.'}
  })
}

function applied(changed:number,singular:string,plural:string):Feedback {
  return changed
    ? {changed,message:changed===1 ? singular : `${changed.toLocaleString('pt-BR')} ${plural}.`}
    : {changed,informative:true,message:'Nenhum produto foi alterado.'}
}

export async function saveProductOrder(previous: string[], ordered: string[], categoryId?: string) {
  return change(async (tx,storeId)=>{
    const before = z.array(id).parse(previous)
    const next = z.array(id).parse(ordered)
    const scope = id.optional().parse(categoryId)
    if (scope) await tx.category.findFirstOrThrow({where:{id:scope,storeId,status:'ACTIVE'},select:{id:true}})
    const products = await tx.product.findMany({
      where:{storeId}, orderBy:[{position:'asc'},{id:'asc'}], select:{id:true,position:true,categoryId:true}
    })
    const inScope = scope ? products.filter(product=>product.categoryId===scope) : products
    if (before.length !== inScope.length || inScope.some((product,index)=>product.id!==before[index]))
      throw new InputError('A ordem mudou em outra sessão. Cancele, atualize a página e abra a ordenação novamente.')

    const scopedIds = new Set(inScope.map(product=>product.id))
    if (next.length !== inScope.length || new Set(next).size !== next.length || next.some(key=>!scopedIds.has(key)))
      throw new InputError('Confira os produtos da lista antes de salvar.')
    if (next.every((key,index)=>key===before[index]))
      return {informative:true,message:'A ordem já estava atualizada.'}

    let index = 0
    const fullOrder = products.map(product=>scopedIds.has(product.id) ? next[index++]! : product.id)
    const positions = new Map(products.map(product=>[product.id,product.position]))
    for (const [position,key] of fullOrder.entries()) {
      if (positions.get(key) !== position) await tx.product.update({where:{id:key,storeId},data:{position}})
    }
    return {message:scope ? 'Ordem da categoria salva.' : 'Ordem da vitrine salva.'}
  })
}

export async function organize(kind:'product'|'category',key:string,operation:string) {
  return change(async(tx,storeId)=>{
    const store = await tx.store.findUniqueOrThrow({where:{id:storeId},include})
    const isProduct = z.enum(['product','category']).parse(kind)==='product'
    const list = isProduct ? store.products : store.categories.filter(c=>c.status==='ACTIVE')
    const index = list.findIndex(row=>row.id===key)
    if (index<0) throw new InputError('Item indisponível.')
    const where = {storeId,id:key}
    if (operation==='remove' && !isProduct) {
      const linked = store.products.some(product=>product.categoryId===key)
      await tx.category.delete({where})
      return {message:linked ? 'Categoria excluída. Os produtos ficaram sem categoria.' : 'Categoria excluída.'}
    } else if (isProduct && ['hide','show','restore'].includes(operation)) {
      const shop = view(store)
      const piece = shop.pieces[index]
      const status = operation==='hide' ? 'INACTIVE' : 'ACTIVE'
      if (piece?.status===status)
        return {changed:0,informative:true,message:status==='INACTIVE' ? 'O produto já estava oculto.' : 'O produto já estava ativo.'}
      if (operation==='show' && !piece?.image) throw new InputError('Adicione uma imagem antes de exibir.')
      await tx.product.update({where,data:{status}})
      const publicPiece = !!piece?.image && hasPublicShowcase(store,shop)
      const message = status==='INACTIVE'
        ? publicPiece ? 'Produto ocultado da vitrine.' : 'Produto ocultado.'
        : publicPiece ? 'Produto visível na vitrine.' : 'Produto marcado como ativo.'
      return {changed:1,message}
    } else {
      const next = index + (z.enum(['up','down']).parse(operation)==='up'?-1:1)
      if (!list[next]) return {informative:true,message:'O item já está nessa posição.'}
      for (const [i,item] of list.entries()) {
        const position = i===index ? next : i===next ? index : i
        if (item.position===position) continue
        const args = {where:{storeId,id:item.id},data:{position}}
        if (isProduct) await tx.product.update(args)
        else await tx.category.update(args)
      }
      return {message:`${isProduct ? 'Produto movido' : 'Categoria movida'} para a posição ${next+1}.`}
    }
  })
}

const productBatch = z.discriminatedUnion('action',[
  z.object({action:z.enum(['hide','show','delete']), ids:z.array(id).min(1)}),
  z.object({action:z.literal('category'), ids:z.array(id).min(1), categoryId:id.nullable()})
])

export async function updateSelectedProducts(input: z.input<typeof productBatch>, sourceCategoryId?: string) {
  return change(async (tx,storeId)=>{
    const batch = productBatch.parse(input)
    const selected = new Set(batch.ids)
    const store = await tx.store.findUniqueOrThrow({where:{id:storeId},include})
    const scope = id.optional().parse(sourceCategoryId)
    const products = store.products.filter(product=>selected.has(product.id))
    if (products.length !== selected.size || (scope && (
      !store.categories.some(category=>category.id===scope && category.status==='ACTIVE') ||
      products.some(product=>product.categoryId!==scope)
    )))
      throw new InputError('Alguns produtos saíram da lista. Atualize a seleção.')

    const where = {storeId,id:{in:[...selected]}}
    if (batch.action === 'category') {
      if (batch.categoryId && !store.categories.some(category=>category.id===batch.categoryId && category.status==='ACTIVE'))
        throw new InputError('Selecione uma categoria disponível da sua loja.')
      const targets = products.filter(product=>product.categoryId!==batch.categoryId).map(product=>product.id)
      const {count} = await tx.product.updateMany({where:{storeId,id:{in:targets}},data:{categoryId:batch.categoryId}})
      return batch.categoryId
        ? applied(count,'1 produto movido para a categoria.','produtos movidos para a categoria')
        : applied(count,'1 produto ficou sem categoria.','produtos ficaram sem categoria')
    }

    const shop = view(store)
    const {visible,pieces} = shop
    if (batch.action === 'show' && pieces.some(piece=>selected.has(piece.id) && !piece.image))
      throw new InputError('Adicione foto a todos os produtos selecionados antes de exibir.')
    if (batch.action === 'delete' && store.publication === 'PUBLISHED' && visible.length && visible.every(piece=>selected.has(piece.id)))
      throw new InputError('Mantenha ao menos um produto visível ou pause a vitrine antes de continuar.')

    if (batch.action === 'delete') {
      const {count} = await tx.product.deleteMany({where})
      const retained = new Set([store.logoKey, store.settings?.heroImageKey])
      for (const product of store.products) {
        if (!selected.has(product.id)) {
          retained.add(product.imageKey)
          product.galleryKeys.forEach(key=>retained.add(key))
        }
      }
      const unusedKeys = products.flatMap(product=>[product.imageKey,...product.galleryKeys])
        .filter((key): key is string=>!!key && !retained.has(key))
      if (unusedKeys.length) await tx.asset.deleteMany({where:{storeId,key:{in:unusedKeys}}})
      return applied(count,'1 produto excluído.','produtos excluídos')
    }

    const status = batch.action==='hide' ? 'INACTIVE' : 'ACTIVE'
    const {count} = await tx.product.updateMany({where:{...where,status:{not:status}},data:{status}})
    if (status==='INACTIVE') return applied(count,'1 produto ocultado.','produtos ocultados')
    return hasPublicShowcase(store,shop)
      ? applied(count,'1 produto visível na vitrine.','produtos visíveis na vitrine')
      : applied(count,'1 produto marcado como ativo.','produtos marcados como ativos')
  })
}

type SettingsField = 'whatsappNumber' | 'logo' | 'banner'

class SettingsFieldError extends InputError {
  constructor(message:string, readonly field:SettingsField) {
    super(message)
  }
}

export type SettingsResult = Result & {refreshNeeded?:boolean;field?:SettingsField}

async function changeSettings(run:(tx:Tx,storeId:string)=>Promise<string|void>, message:string):Promise<SettingsResult> {
  const owner = (await auth())?.user?.id
  if (!owner) redirect('/login')
  try {
    const applied = await changeStore(owner,run)
    return revalidateSettings(applied ?? message)
  } catch(error) {
    return {ok:false,message:changeError(error),field:error instanceof SettingsFieldError ? error.field : undefined}
  }
}

export async function contact(form:FormData) {
  return changeSettings(async(tx,storeId)=>{
    const whatsappNumber = text.parse(form.get('whatsappNumber')).replace(/^\+/,'').replace(/[ ()-]/g,'')
    if (!validPhone(whatsappNumber)) throw new SettingsFieldError('Confira o número completo com DDI e DDD.','whatsappNumber')
    await tx.storeSettings.update({where:{storeId},data:{whatsappNumber,
      whatsappGreeting:long.parse(form.get('whatsappGreeting')),whatsappClosing:long.parse(form.get('whatsappClosing'))}})
  },'WhatsApp salvo.')
}

export async function appearance(form:FormData) {
  return changeSettings(async(tx,storeId)=>{
    const design = designSchema.parse(Object.fromEntries(form))
    const colors = palette.parse(Object.fromEntries(form))
    const store = await tx.store.findUniqueOrThrow({where:{id:storeId},include:{settings:true}})
    const showHero = z.enum(['true','false']).parse(form.get('showHero') ?? String(store.settings?.showHero ?? true)) === 'true'
    async function replaceImage(field:'logo'|'banner', current?:string|null) {
      try {
        return await replace(tx,storeId,form,field,current)
      } catch(error) {
        if (error instanceof InputError) throw new SettingsFieldError(error.message,field)
        throw error
      }
    }
    const logoKey = await replaceImage('logo',store.logoKey)
    const heroImageKey = showHero ? await replaceImage('banner',store.settings?.heroImageKey) : store.settings?.heroImageKey
    await tx.store.update({where:{id:storeId},data:{logoKey,settings:{update:{
      design:{...design,favoritePalettes:readFavoritePalettes(store.settings?.design)},
      ...colors,layout:z.enum(['GRID','LIST']).parse(form.get('layout')),showHero,heroImageKey,
      heroTitle:text.parse(form.get('heroTitle')),heroDescription:long.parse(form.get('heroDescription')),
    }}}})
  },'Aparência aplicada.')
}

export async function updateFavoritePalette(input: unknown, save: boolean) {
  return changeSettings(async(tx,storeId)=>{
    const colors = palette.parse(input)
    const add = z.boolean().parse(save)
    const { design } = await tx.storeSettings.findUniqueOrThrow({where:{storeId},select:{design:true}})
    const favorites = readFavoritePalettes(design)
    const key = paletteKey(colors)
    const exists = favorites.some(item => paletteKey(item) === key)
    if (exists === add) return
    if (add && favorites.length >= favoritePaletteLimit)
      throw new InputError('Você pode salvar até três paletas favoritas.')
    const favoritePalettes = add ? [...favorites,colors] : favorites.filter(item => paletteKey(item) !== key)
    const previous = design && typeof design === 'object' && !Array.isArray(design) ? design : {}
    await tx.storeSettings.update({where:{storeId},data:{design:{...previous,favoritePalettes}}})
  },save?'Paleta salva nos favoritos.':'Paleta removida dos favoritos.')
}

export async function publish(active:boolean,slug:string) {
  return changeSettings(async(tx,storeId)=>{
    const store = await tx.store.findUniqueOrThrow({where:{id:storeId},include})
    if (store.slug!==slug || store.publication==='SUSPENDED') throw new InputError('Confira o endereço e o estado da loja.')
    if (active && subscription(store).expired) throw new InputError('Confirme a assinatura para publicar.')
    if (z.boolean().parse(active) && !view(store).ready) throw new InputError('Conclua as três etapas antes de publicar.')
    await tx.store.update({where:{id:storeId},data:{publication:active?'PUBLISHED':'DRAFT'}})
    if (active && store.firstPublishedAt) return 'Vitrine republicada.'
  },active?'Vitrine publicada.':'Vitrine pausada.')
}

export async function testContact(expected:string) {
  const number = (await currentShop()).settings?.whatsappNumber
  if (!number || number!==expected || !validPhone(number))
    return {ok:false,message:'O número mudou. Atualize a página e confira antes de testar.'}
  return {ok:true,message:'Abrindo WhatsApp para teste.',url:buildWhatsAppUrl(number,'Teste de contato da minha loja.')}
}
