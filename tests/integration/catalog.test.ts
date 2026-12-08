import { profile } from "../profile"
import { expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { prisma } from '@/lib/db/prisma'
import { registerUser } from '@/modules/auth/services/register.user'
import { address, suggestAddress } from '@/lib/store-address'

it('normaliza nomes e reserva as rotas da plataforma', () => {
  expect(suggestAddress('  Ateliê & Cia! ')).toBe('atelie-cia')
  for (const name of ['admin','login','cadastro','api','_next','a/b','-a','a--b']) {
    expect(address.safeParse(name).success).toBe(false)
    expect(address.safeParse(suggestAddress(name)).success).toBe(true)
  }
})

it('reserva links concorrentes, protege publicação e preserva referências', async () => {
  const suffix = randomUUID()
  const emails = [1,2,3].map(n => n + suffix + '@example.com')
  try {
    const results = await Promise.all(emails.map(email => registerUser({
      email, profile, storeName: 'Café '+suffix, name: 'Teste', password: 'Teste@123',
    })))
    const base = 'cafe-'+suffix
    expect(results.map(r => r.data?.store.slug).sort()).toEqual([base,base+'-2',base+'-3'])
    const store = await prisma.store.findUniqueOrThrow({where:{slug:base},include:{settings:true,owner:{include:{profile:true}}}})
    expect(store.publication).toBe('DRAFT')
    expect(store.settings?.layout).toBe('GRID')
    expect(store.owner.profile).toBeTruthy()
    const storeId = store.id
    const where = {id:storeId}
    const publish = () => prisma.store.update({where,data:{publication:'PUBLISHED'}})
    await expect(publish()).rejects.toThrow()
    await expect(prisma.product.create({data:{storeId}})).rejects.toThrow()
    const data = {storeId,imageKey:'demo.svg'}
    const a = await prisma.product.create({data})
    const b = await prisma.product.create({data:{...data,price:0}})
    expect(a.price).toBeNull()
    expect(b.price?.toNumber()).toBe(0)
    expect(a.name).toBeNull()
    expect(a.reference).not.toBe(b.reference)
    expect(a.slug).not.toBe(b.slug)
    await expect(prisma.product.update({where:{id:a.id},data:{reference:'outra'}})).rejects.toThrow()
    await prisma.user.update({where:{id:store.ownerId},data:{emailVerified:new Date()}})
    await prisma.storeSettings.update({where:{storeId},data:{whatsappNumber:'5511999999999'}})
    expect((await publish()).firstPublishedAt).toBeInstanceOf(Date)
    await prisma.store.update({where,data:{publication:'SUSPENDED'}})
    await expect(prisma.store.update({where,data:{slug:'outro'}})).rejects.toThrow()
  } finally {
    await prisma.user.deleteMany({where:{email:{in:emails}}})
  }
}, 20000)
