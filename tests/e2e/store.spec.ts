import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
test.afterAll(async () => prisma.$disconnect())

test('criar loja, recuperar link ocupado e entrar novamente', async ({page}, info) => {
  const id = randomUUID().slice(0,8)
  const email = id + '@example.com'
  const password = 'Exemplo@123'
  const name = 'Ateliê Aurora '+id
  const login = async () => {
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha',{exact:true}).fill(password)
  }
  try {
    await page.goto('/admin')
    await expect(page).toHaveURL(/login$/)
    await page.goto('/')
    await expect(page.getByRole('heading',{name:'Crie sua loja'})).toBeVisible()
    await page.screenshot({path:info.outputPath('cadastro.png'),fullPage:true,scale:'css'})
    await page.getByLabel('Nome da loja').fill(name)
    await page.getByLabel('Seu nome').fill('Lojista Teste')
    await login()
    await page.getByLabel('Confirmar senha').fill(password)
    await page.getByRole('button',{name:'Criar minha loja'}).click()
    const slug = page.getByLabel('Endereço da loja')
    await expect(slug).toHaveValue('atelie-aurora-'+id)
    await page.screenshot({path:info.outputPath('painel.png'),fullPage:true,scale:'css'})
    expect(await slug.evaluate(el => el.getBoundingClientRect().right <= el.closest('section')!.getBoundingClientRect().right)).toBe(true)
    await slug.fill('loja-demo')
    await page.getByText('Lista',{exact:true}).click()
    const save = page.getByRole('button',{name:'Salvar alterações'})
    await save.click()
    await page.getByRole('button',{name:/Usar \/loja-demo-/}).click()
    await slug.fill('aurora-'+id)
    await save.click()
    await expect(page.getByRole('status')).toContainText('salvas')
    await page.getByRole('button',{name:'Sair'}).click()
    await login()
    await page.getByRole('button',{name:'Entrar'}).click()
    await expect(slug).toHaveValue('aurora-'+id)
    await expect(page.getByLabel('Lista')).toBeChecked()
    const url = '/aurora-'+id
    expect((await page.goto(url))?.status()).toBe(404)
    const user = await prisma.user.update({where:{email},data:{emailVerified:new Date()},include:{store:true}})
    const storeId = user.store!.id
    await prisma.storeSettings.update({where:{storeId},data:{whatsappNumber:'5511999999999'}})
    await prisma.product.create({data:{storeId,imageKey:'demo.svg'}})
    await prisma.store.update({where:{id:storeId},data:{publication:'PUBLISHED'}})
    await page.goto(url)
    await expect(page.getByRole('heading',{name})).toBeVisible()
    await expect(page.getByText('Sob consulta')).toBeVisible()
    await prisma.store.update({where:{id:storeId},data:{publication:'SUSPENDED'}})
    expect((await page.goto(url))?.status()).toBe(404)
  } finally {
    await prisma.user.deleteMany({where:{email}})
  }
})
