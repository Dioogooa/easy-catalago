import { expect, it, vi } from 'vitest'
import { revalidatePath } from 'next/cache'
import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { prisma } from '@/lib/db/prisma'
import { reserve, product, category, organize, publish, contact, appearance, testContact, updateSelectedProducts, saveProductOrder } from '@/app/admin/manage'
import { publicShop } from '@/lib/public-shop'
import { palette, fallback } from '@/lib/catalog'
import { buildWhatsAppMessage } from '@/lib/whatsapp'
import { save } from '@/app/admin/actions'

const auth = vi.hoisted(()=>vi.fn())
vi.mock('@/auth',()=>({auth}))
vi.mock('next/cache',()=>({revalidatePath:vi.fn()}))

function form(values:Record<string,string|File>) {
  const data = new FormData()
  Object.entries(values).forEach(([k,v])=>data.set(k,v))
  return data
}

it('confirma configurações gravadas mesmo quando a revalidação falha', async () => {
  const owner = await prisma.user.create({data:{
    name:'Teste',email:randomUUID()+'@example.com',emailVerified:new Date(),
    store:{create:{name:'Teste',slug:'teste-'+randomUUID(),settings:{create:{}},products:{create:{
      slug:'produto',reference:'P1001',imageKey:'demo.svg',
    }}}},
  },include:{store:true}})
  const storeId = owner.store!.id
  const slug = 'editada-'+randomUUID()
  const failRefresh = () => vi.mocked(revalidatePath).mockImplementationOnce(()=>{ throw new Error('cache indisponível') })
  auth.mockResolvedValue({user:{id:owner.id}})
  try {
    failRefresh()
    expect(await save({message:''}, form({slug,layout:'LIST'}))).toMatchObject({ok:true,refreshNeeded:true})
    failRefresh()
    expect(await contact(form({
      whatsappNumber:'5511999999999',whatsappGreeting:'Olá',whatsappClosing:'',
    }))).toMatchObject({ok:true,refreshNeeded:true})
    failRefresh()
    expect(await appearance(form({
      ...fallback,layout:'GRID',heroTitle:'Título aplicado',heroDescription:'',
    }))).toMatchObject({ok:true,refreshNeeded:true})
    failRefresh()
    expect(await publish(true,slug)).toMatchObject({ok:true,message:'Vitrine publicada.',refreshNeeded:true})
    const stored = await prisma.store.findUniqueOrThrow({where:{id:storeId},include:{settings:true}})
    expect(stored).toMatchObject({slug,publication:'PUBLISHED',settings:{
      whatsappNumber:'5511999999999',heroTitle:'Título aplicado',layout:'GRID',
    }})
    failRefresh()
    expect(await publish(false,slug)).toMatchObject({ok:true,message:'Vitrine pausada.',refreshNeeded:true})
    expect(await prisma.store.findUniqueOrThrow({where:{id:storeId}})).toMatchObject({
      publication:'DRAFT',firstPublishedAt:stored.firstPublishedAt,
    })
  } finally {
    await prisma.user.delete({where:{id:owner.id}})
  }
})

it('não confunde preço ausente e zero, calcula subtotal e valida contraste',()=>{
  const missing = {reference:'P1',quantity:1,price:null}
  expect(buildWhatsAppMessage({phoneNumber:'',items:[missing]})).not.toMatch(/total/i)
  const mixed = buildWhatsAppMessage({phoneNumber:'',items:[missing,
    {reference:'P2',quantity:3,price:0.1},{reference:'P3',quantity:1,price:0}]})
  expect(mixed).toContain('Subtotal dos itens com preço')
  expect(mixed).toContain('0,30')
  expect(mixed).toContain('0,00')
  expect(palette.safeParse({...fallback,textColor:fallback.backgroundColor}).success).toBe(false)
})

it('isola referências, categorias e peças e mantém endereço e data após pausa',async()=>{
  const create = ()=>prisma.user.create({data:{name:'Teste',email:randomUUID()+'@example.com',
    store:{create:{name:'Teste',slug:randomUUID(),settings:{create:{}}}}},include:{store:true}})
  const a = await create(), b = await create()
  const login = (id:string)=>auth.mockResolvedValue({user:{id}})
  const {id:storeId,slug} = a.store!
  try {
    login(a.id)
    const reference = (await reserve()).reference!
    const photo = new File([new Uint8Array(await sharp('public/demo.svg').png().toBuffer())],'ok.png',{type:'image/png'})
    const data = form({reference,photo})
    login(b.id)
    expect((await product(data)).ok).toBe(false)
    await category(form({name:'Outra loja'}))
    const other = await prisma.category.findFirstOrThrow({where:{storeId:b.store!.id}})
    login(a.id)
    data.set('categoryId',other.id)
    expect((await product(data)).ok).toBe(false)
    expect((await organize('category',other.id,'remove')).ok).toBe(false)
    data.delete('categoryId')
    for(const bytes of [new Uint8Array(8),new Uint8Array(5242881)]) {
      data.set('photo',new File([bytes],'falso.png',{type:'image/png'}))
      expect((await product(data)).ok).toBe(false)
    }
    data.set('photo',photo)
    expect(await product(data)).toMatchObject({ok:true,operation:'created',reference,listNeedsRefresh:false})
    expect((await product(data)).ok).toBe(false)
    const first = await prisma.product.findFirstOrThrow({where:{storeId}})
    expect(first.reference).toBe(reference)
    vi.mocked(revalidatePath).mockImplementationOnce(()=>{ throw new Error('cache indisponível') })
    expect(await product(form({id:first.id,reference,price:'0'}))).toMatchObject({
      ok:true,operation:'updated',id:first.id,reference,listNeedsRefresh:true,
    })
    expect((await prisma.product.findUniqueOrThrow({where:{id:first.id}})).price?.toNumber()).toBe(0)
    const stored = await prisma.asset.findUniqueOrThrow({where:{key:first.imageKey!}})
    expect((await sharp(stored.body).metadata()).format).toBe('webp')
    login(b.id)
    expect((await product(form({id:first.id,reference,photo}))).ok).toBe(false)
    login(a.id)
    const phone = form({whatsappNumber:'55',whatsappGreeting:'Olá',whatsappClosing:''})
    expect((await contact(phone)).ok).toBe(false)
    phone.set('whatsappNumber','5511999999999')
    expect((await contact(phone)).ok).toBe(true)
    expect((await testContact('5511888888888')).ok).toBe(false)
    expect((await publish(true,slug)).ok).toBe(false)
    await prisma.user.update({where:{id:a.id},data:{emailVerified:new Date()}})
    expect((await publish(true,slug)).ok).toBe(true)
    const date = async()=>(await prisma.store.findUniqueOrThrow({where:{id:storeId}})).firstPublishedAt
    const start = await date()
    expect(await organize('product',first.id,'hide')).toMatchObject({ok:true,message:'Produto ocultado da vitrine.'})
    expect((await publicShop(slug))?.snapshot.pieces).toEqual([])
    const appearanceSettings = {...fallback,layout:'GRID',heroTitle:'',heroDescription:''}
    expect((await appearance(form(appearanceSettings))).ok).toBe(true)
    expect(await organize('product',first.id,'show')).toMatchObject({ok:true,message:'Produto visível na vitrine.'})
    await category(form({name:'Uma'}))
    await category(form({name:'Duas'}))
    const cat = await prisma.category.findFirstOrThrow({where:{storeId,name:'Duas'}})
    expect((await organize('category',cat.id,'up')).ok).toBe(true)
    const next = (await reserve()).reference!
    expect((await product(form({reference:next,photo,categoryId:cat.id,price:'0'}))).ok).toBe(true)
    const second = await prisma.product.findFirstOrThrow({where:{storeId,reference:next}})
    await organize('product',second.id,'up')
    await organize('category',cat.id,'remove')
    const updated = await prisma.product.findUniqueOrThrow({where:{id:second.id}})
    expect([updated.position,updated.categoryId,updated.price?.toNumber()]).toEqual([0,null,0])
    expect((await updateSelectedProducts({action:'hide',ids:[first.id,second.id]})).ok).toBe(true)
    expect((await publicShop(slug))?.snapshot.pieces).toEqual([])
    expect(await updateSelectedProducts({action:'show',ids:[second.id]})).toMatchObject({
      ok:true,changed:1,message:'1 produto visível na vitrine.',
    })
    expect((await publicShop(slug))?.snapshot.pieces.map(piece=>piece.id)).toEqual([second.id])
    expect((await appearance(form({...appearanceSettings,primaryColor:fallback.backgroundColor}))).ok).toBe(false)
    expect((await publish(false,slug)).ok).toBe(true)
    expect((await publish(true,slug)).ok).toBe(true)
    expect(await date()).toEqual(start)
  } finally {
    await prisma.user.deleteMany({where:{id:{in:[a.id,b.id]}}})
  }
},20000)

it('conta as alterações em lote e rejeita seleções desatualizadas ou de outra loja',async()=>{
  const create = ()=>prisma.user.create({data:{name:'Teste',email:randomUUID()+'@example.com',
    store:{create:{name:'Teste',slug:randomUUID()}}},include:{store:true}})
  const a = await create(), b = await create()
  const storeId = a.store!.id, otherStore = b.store!.id
  auth.mockResolvedValue({user:{id:a.id}})
  try {
    const target = await prisma.category.create({data:{name:'Destino',slug:randomUUID(),storeId}})
    const other = await prisma.category.create({data:{name:'Outra loja',slug:randomUUID(),storeId:otherStore}})
    const active = await prisma.product.create({data:{storeId,imageKey:'demo.svg'}})
    const hidden = await prisma.product.create({data:{storeId,imageKey:'demo.svg',status:'INACTIVE',categoryId:target.id}})
    const foreign = await prisma.product.create({data:{storeId:otherStore,imageKey:'demo.svg'}})
    const ids = [active.id,hidden.id,hidden.id]

    expect(await updateSelectedProducts({action:'category',ids,categoryId:other.id})).toMatchObject({ok:false})
    expect(await updateSelectedProducts({action:'hide',ids:[active.id,foreign.id]})).toMatchObject({ok:false})
    expect(await updateSelectedProducts({action:'category',ids:[active.id],categoryId:null},target.id)).toMatchObject({ok:false})
    expect(await updateSelectedProducts({action:'category',ids,categoryId:target.id})).toMatchObject({ok:true,changed:1})
    expect(await updateSelectedProducts({action:'category',ids,categoryId:target.id})).toMatchObject({ok:true,changed:0,informative:true})
    vi.mocked(revalidatePath).mockImplementationOnce(()=>{ throw new Error('cache indisponível') })
    expect(await updateSelectedProducts({action:'hide',ids})).toMatchObject({
      ok:true,changed:1,message:'1 produto ocultado.',refreshNeeded:true,
    })
    expect(await updateSelectedProducts({action:'hide',ids})).toMatchObject({ok:true,changed:0,informative:true})
    expect(await updateSelectedProducts({action:'show',ids})).toMatchObject({ok:true,changed:2,message:'2 produtos marcados como ativos.'})
    expect(await updateSelectedProducts({action:'category',ids,categoryId:null})).toMatchObject({ok:true,changed:2})
    expect(await updateSelectedProducts({action:'delete',ids:[hidden.id]})).toMatchObject({ok:true,changed:1})
    expect(await updateSelectedProducts({action:'delete',ids})).toMatchObject({ok:false,message:'Alguns produtos saíram da lista. Atualize a seleção.'})
    expect(await prisma.product.count({where:{id:{in:[active.id,foreign.id]},status:'ACTIVE'}})).toBe(2)
  } finally {
    await prisma.user.deleteMany({where:{id:{in:[a.id,b.id]}}})
  }
})

it('serializa alterações de ordem concorrentes e reverte gravações parciais',async()=>{
  const storeId = randomUUID()
  const key = 'test_order_' + storeId.replaceAll('-','')
  const owner = await prisma.user.create({data:{name:'Teste',email:randomUUID()+'@example.com',
    store:{create:{id:storeId,name:'Teste',slug:randomUUID()}}}})
  auth.mockResolvedValue({user:{id:owner.id}})
  const readOrder = async ()=>(await prisma.product.findMany({
    where:{storeId},orderBy:{position:'asc'},select:{id:true}
  })).map(product=>product.id)
  try {
    const create = (position:number)=>prisma.product.create({data:{storeId,imageKey:'demo.svg',position}})
    const [a,b,c] = await Promise.all([create(0),create(1),create(2)])
    const initial = [a.id,b.id,c.id]
    const first = [b.id,a.id,c.id] as const, second = [c.id,a.id,b.id] as const
    const results = await Promise.all([saveProductOrder(initial,[...first]),saveProductOrder(initial,[...second])])
    expect(results.filter(result=>result.ok)).toHaveLength(1)
    expect(results.find(result=>!result.ok)?.message).toContain('A ordem mudou em outra sessão.')
    const committed = results[0].ok ? first : second
    expect(await readOrder()).toEqual(committed)

    // Rejeita a segunda atualização da próxima ordenação após a primeira já ter sido executada.
    await prisma.$executeRawUnsafe(`CREATE FUNCTION ${key}() RETURNS trigger LANGUAGE plpgsql
      AS $$ BEGIN RAISE EXCEPTION 'Falha de teste na posição'; END; $$`)
    await prisma.$executeRawUnsafe(`CREATE TRIGGER ${key} BEFORE UPDATE OF position ON products
      FOR EACH ROW WHEN (NEW."storeId" = '${storeId}' AND NEW.position = 1)
      EXECUTE FUNCTION ${key}()`)
    expect(await saveProductOrder([...committed],[committed[1],committed[0],committed[2]])).toMatchObject({ok:false})
    expect(await readOrder()).toEqual(committed)
  } finally {
    await prisma.$executeRawUnsafe(`DROP TRIGGER IF EXISTS ${key} ON products`)
    await prisma.$executeRawUnsafe(`DROP FUNCTION IF EXISTS ${key}()`)
    await prisma.user.delete({where:{id:owner.id}})
  }
},20000)
