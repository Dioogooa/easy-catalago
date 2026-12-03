import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
test.afterAll(async () => prisma.$disconnect())

test('criar loja, recuperar link ocupado e entrar novamente', async ({page}, info) => {
  const id = randomUUID().slice(0,8)
  let email = id + '@example.com'
  let password = 'Exemplo@123'
  const name = 'Ateliê Aurora '+id
  const login = async () => {
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha',{exact:true}).fill(password)
  }
  try {
    await page.goto('/admin')
    await expect(page).toHaveURL(/login$/)
    await page.goto('/')
    await page.screenshot({path:info.outputPath('inicio.png'),fullPage:true,scale:'css'})
    await page.getByRole('link',{name:/Ver exemplo/}).click()
    await page.getByRole('button',{name:'Adicionar Bolsa Sol'}).click()
    await expect(page.getByText(/Total estimado/)).toContainText('138,90')
    await page.getByRole('link',{name:/Criar minha loja/}).click()
    await expect(page.getByRole('heading',{name:'Crie sua loja'})).toBeVisible()
    await page.screenshot({path:info.outputPath('cadastro.png'),fullPage:true,scale:'css'})
    await page.getByLabel('Nome da loja').fill(name)
    await page.getByLabel('Seu nome').fill('Lojista Teste')
    await login()
    await page.getByLabel('Confirmar senha').fill(password)
    await page.getByRole('button',{name:/Continuar/}).click()
    await page.screenshot({path:info.outputPath('titular.png'),fullPage:true,scale:'css'})
    await page.getByLabel('CPF').fill('11111111111')
    await page.getByLabel('CEP').fill('01001-000')
    await page.getByLabel('Logradouro').fill('Rua Teste')
    await page.getByLabel('Sem número').check()
    await page.getByLabel('Bairro').fill('Centro')
    await page.getByLabel('Cidade').fill('São Paulo')
    await page.getByLabel('UF').selectOption('SP')
    const create = page.getByRole('button',{name:'Criar minha loja'})
    await create.click()
    await expect(page.getByText('Confira os dígitos do CPF.')).toBeVisible()
    await page.getByLabel('CPF').fill('529.982.247-25')
    await create.click()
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
    await expect(page.getByText(/Alterações salvas/)).toBeVisible()
    async function followMail(to:string,subject:string) {
      const api = 'http://127.0.0.1:8026/api/v1/'
      let mailId = ''
      await expect.poll(async ()=>{
        const data = await (await page.request.get(api+'search',{params:{query:'to:'+to}})).json()
        mailId = data.messages.find((m:{Subject:string})=>m.Subject.startsWith(subject))?.ID
        return !!mailId
      }).toBe(true)
      const mail = await (await page.request.get(api+'message/'+mailId)).json()
      const link = mail.Text.split(/\s+/).find((line:string)=>line.startsWith('http://localhost:3101/'))
      await page.goto(link)
    }
    await followMail(email,'Confirme seu e-mail')
    await page.getByRole('button',{name:'Confirmar e-mail'}).click()
    await expect(page.getByText(/E-mail confirmado/)).toBeVisible()
    const other = await prisma.store.findUniqueOrThrow({where:{slug:'loja-demo'}})
    await page.goto('/admin/perfil?userId='+other.ownerId)
    await expect(page.getByLabel('Seu nome completo')).toHaveValue('Lojista Teste')
    await page.getByLabel('Cidade').fill('Santos')
    await page.getByRole('button',{name:'Salvar perfil'}).click()
    await expect(page.getByText('Perfil atualizado.')).toBeVisible()
    await page.reload()
    await expect(page.getByLabel('Cidade')).toHaveValue('Santos')
    const next = 'novo-'+email
    await page.getByLabel('Novo e-mail').fill(next)
    await page.getByLabel('Senha atual').fill(password)
    await page.getByRole('button',{name:/Enviar confirmação/}).click()
    await expect(page.getByText(/link vale por/)).toBeVisible()
    expect(await prisma.user.count({where:{email}})).toBe(1)
    await followMail(next,'Confirme seu novo')
    await page.getByRole('button',{name:'Confirmar e-mail'}).click()
    await expect(page.getByText(/E-mail confirmado/)).toBeVisible()
    email = next
    await page.goto('/admin/perfil')
    await expect(page).toHaveURL(/login$/)
    await page.getByRole('link',{name:/Esqueci/}).click()
    await expect(page.getByRole('heading',{name:'Recuperar senha'})).toBeVisible()
    await page.getByLabel('E-mail').fill(email)
    await page.getByRole('button',{name:'Enviar link'}).click()
    await followMail(email,'Redefina')
    password = 'Segunda@123'
    await page.getByLabel('Nova senha').fill(password)
    await page.getByLabel('Confirmar senha').fill(password)
    await page.getByRole('button',{name:'Definir nova senha'}).click()
    await expect(page.getByText(/Senha atualizada/)).toBeVisible()
    await page.goto('/login')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha',{exact:true}).fill('Exemplo@123')
    await page.getByRole('button',{name:'Entrar'}).click()
    await expect(page.getByText('Confira o e-mail e a senha.')).toBeVisible()
    await login()
    await page.getByRole('button',{name:'Entrar'}).click()
    await page.getByRole('button',{name:'Sair'}).click()
    await login()
    await page.getByRole('button',{name:'Entrar'}).click()
    await expect(slug).toHaveValue('aurora-'+id)
    await expect(page.getByLabel('Lista')).toBeChecked()
    const url = '/aurora-'+id
    expect((await page.goto(url))?.status()).toBe(404)
    const user = await prisma.user.findUniqueOrThrow({where:{email},include:{store:true}})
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
    await prisma.user.deleteMany({where:{email:{in:[id+'@example.com','novo-'+id+'@example.com']}}})
  }
})
