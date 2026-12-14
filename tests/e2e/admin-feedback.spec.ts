import { expect, test } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { randomUUID } from 'node:crypto'
import { hash } from 'bcryptjs'
import sharp from 'sharp'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
const password = 'Exemplo@123'
const productsPath = '/admin/produtos'

const pilot = test.extend<{ storeId: string }>({
  storeId: async ({ page }, runPilot) => {
    const slug = 'piloto-' + randomUUID()
    const email = slug + '@example.com'
    const owner = await prisma.user.create({ data: {
      name: 'Lojista teste', email, passwordHash: await hash(password, 10),
      store: { create: { slug, name: 'Loja piloto', settings: { create: {} } } },
    }, include: { store: true } })
    try {
      await page.goto('/login')
      await page.getByLabel('E-mail').fill(email)
      await page.getByLabel('Senha', { exact: true }).fill(password)
      await page.getByRole('button', { name: 'Entrar' }).click()
      await expect(page).toHaveURL(/\/admin$/)
      await page.goto(productsPath)
      await runPilot(owner.store!.id)
    } finally {
      await page.close()
      await prisma.user.delete({ where: { id: owner.id } })
    }
  },
})
pilot.afterAll(() => prisma.$disconnect())

const photo = async () => ({
  name: 'foto.png', mimeType: 'image/png', buffer: await sharp('public/demo.svg').png().toBuffer(),
})

pilot('aguarda o servidor, bloqueia envio duplo e confirma criação e edição sob filtro', async ({ page, storeId, isMobile }, info) => {
  await page.setViewportSize(isMobile ? { width: 390, height: 850 } : { width: 1440, height: 900 })
  const search = page.getByRole('searchbox', { name: 'Buscar por nome ou referência' })
  await search.fill('busca sem correspondência')
  await page.getByRole('button', { name: 'Novo produto' }).click()
  await expect(page.getByRole('heading', { name: 'Novo produto' })).toBeFocused()
  const image = page.getByLabel(/^Foto · Ref\./)
  await image.setInputFiles(await photo())
  await page.getByLabel('Preço (R$)').fill('0')

  let requests = 0
  const gate = Promise.withResolvers<void>()
  await page.route('**' + productsPath, async route => {
    if (route.request().method() !== 'POST') return route.continue()
    requests++
    await gate.promise
    await route.continue()
  })
  try {
    await page.evaluate(() => {
      const form = document.querySelector<HTMLFormElement>('#piece')!
      form.requestSubmit()
      form.requestSubmit()
    })
    await expect(page.getByRole('button', { name: 'Cadastrando produto…' })).toBeDisabled()
    await expect(page.getByText(/Produto cadastrado/)).toHaveCount(0)
    expect(await prisma.product.count({ where: { storeId } })).toBe(0)
    await page.getByRole('button', { name: 'Cadastrando produto…' }).screenshot({
      path: info.outputPath('gravacao-pendente.png'), animations: 'disabled',
    })
  } finally {
    gate.resolve()
  }

  const confirmation = page.getByRole('status').filter({ hasText: /Produto cadastrado/ })
  await expect(confirmation).toBeVisible()
  expect(requests).toBe(1)
  const saved = await prisma.product.findFirstOrThrow({ where: { storeId } })
  expect([saved.name, saved.price?.toNumber()]).toEqual([null, 0])
  await expect(confirmation).toHaveText('Produto cadastrado · Ref. ' + saved.reference)
  await expect(page.getByRole('heading', { name: 'Produtos', exact: true })).toBeFocused()
  await expect(search).toHaveValue('busca sem correspondência')
  await expect(page.getByText('O produto está fora dos filtros atuais.')).toBeVisible()
  await expect(confirmation.locator('span').first()).toHaveCSS('animation-name', 'product-check-in')
  await page.locator('.product-save-confirmation').screenshot({ path: info.outputPath('produto-cadastrado.png') })

  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await page.getByRole('button', { name: 'Ver produto' }).click()
  await page.getByLabel('Nome do produto').fill('Peça revisada')
  await page.getByRole('button', { name: 'Salvar produto' }).click()
  const updated = page.getByRole('status').filter({ hasText: /Alterações do produto salvas/ })
  await expect(updated).toHaveText('Alterações do produto salvas · Ref. ' + saved.reference)
  await expect(updated.locator('span').first()).toHaveCSS('animation-name', 'none')
  expect((await prisma.product.findUniqueOrThrow({ where: { id: saved.id } })).name).toBe('Peça revisada')
  await expect(search).toHaveValue('busca sem correspondência')
})

pilot('preserva o formulário após rejeição e depois de perder uma resposta gravada', async ({ page, context, storeId, isMobile }) => {
  await page.setViewportSize(isMobile ? { width: 320, height: 780 } : { width: 768, height: 900 })
  await page.getByRole('button', { name: 'Novo produto' }).click()
  const image = page.getByLabel(/^Foto · Ref\./)
  const description = page.getByLabel('Descrição', { exact: true })
  await description.fill('Rascunho preservado')
  await image.setInputFiles({ name: 'invalida.png', mimeType: 'image/png', buffer: Buffer.from('inválida') })
  const save = page.getByRole('button', { name: 'Salvar produto' })
  await page.getByRole('textbox', { name: 'Nome do produto' }).press('Enter')
  await expect(page.getByRole('alert').filter({ hasText: /Use uma foto/ })).toBeInViewport()
  await expect(image).toHaveAttribute('aria-invalid', 'true')
  await expect(description).toHaveValue('Rascunho preservado')
  expect(await prisma.product.count({ where: { storeId } })).toBe(0)

  await image.setInputFiles(await photo())
  await page.route('**' + productsPath, async route => {
    if (route.request().method() !== 'POST') return route.continue()
    await route.fetch({ maxRetries: 0 })
    await route.abort('failed')
  })
  await save.click()
  await expect(page.getByRole('alert').filter({ hasText: /confirmar se o produto foi salvo/ })).toBeInViewport()
  await expect(description).toHaveValue('Rascunho preservado')
  expect(await image.evaluate(input => (input as HTMLInputElement).files?.length)).toBe(1)
  await expect(page.getByText(/Produto cadastrado/)).toHaveCount(0)
  const persisted = await prisma.product.findFirstOrThrow({ where: { storeId } })
  const [list] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: 'Conferir lista (nova aba)' }).click(),
  ])
  await expect(list.getByRole('heading', { name: 'Peça ' + persisted.reference })).toBeVisible()
  await expect.poll(()=>list.locator('.inventory-thumb img').evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await list.close()
  await expect(description).toHaveValue('Rascunho preservado')
  expect(await prisma.product.count({ where: { storeId } })).toBe(1)
})

pilot('separa a prévia, os favoritos e a aplicação da aparência em 320 px', async ({ page, storeId, isMobile }, info) => {
  await page.setViewportSize(isMobile ? { width: 320, height: 780 } : { width: 1440, height: 900 })
  await page.goto('/admin/aparencia')
  const readSettings = () => prisma.storeSettings.findUniqueOrThrow({ where: { storeId } })
  const original = await readSettings()
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const accent = page.getByLabel('Destaque', { exact: true })
  const apply = button('Aplicar aparência')
  await expect(apply).toBeDisabled()

  await page.getByText('Paletas prontas', { exact: true }).click()
  await button('Luxo e sofisticação').click()
  await page.getByText('Paletas prontas', { exact: true }).click()
  if (isMobile) await button('Ver prévia').click()
  await expect(page.getByText('Alterações por aplicar')).toBeVisible()
  await expect(page.locator('.preview-viewport:visible .front')).toHaveCSS('--tone', '#7f5a20')
  if (isMobile) await button('Voltar à edição').click()
  expect((await readSettings()).primaryColor).toBe(original.primaryColor)

  for (const [index, color] of ['#7f5a20', '#234a9e', '#465437'].entries()) {
    await accent.fill(color)
    await button('Favoritar cores atuais').click()
    await expect(page.locator('.favorite-list li')).toHaveCount(index + 1)
  }
  await accent.fill('#353b41')
  await expect(button('Limite de 3 favoritas')).toBeDisabled()
  await expect(page.getByText('Paleta salva nos favoritos.')).toBeVisible()
  expect((await readSettings()).primaryColor).toBe(original.primaryColor)

  await accent.fill('#fbf4e5')
  const alert = page.getByRole('status').filter({ hasText: /Aumente o contraste/ })
  await expect(apply).toBeDisabled()
  await alert.scrollIntoViewIfNeeded()
  await expect(alert).toBeInViewport({ ratio: 1 })
  await expect(alert.locator('xpath=ancestor::form')).toHaveAttribute('id', 'appearance')
  await button('Revisar cores').click()
  await expect(accent).toBeFocused()
  await accent.fill('#353b41')

  await page.getByText('Topo da vitrine', { exact:true }).click()
  await page.locator('.appearance-section summary strong').getByText('Logo', { exact:true }).click()
  const logo = page.getByLabel('Logo', { exact:true })
  await logo.setInputFiles({name:'imagem.png', mimeType:'image/png', buffer:Buffer.from('imagem quebrada')})
  await apply.click()
  const error = page.getByRole('status').filter({ hasText:/Use uma foto JPG, PNG ou WebP válida/ })
  await expect(error).toBeInViewport({ ratio:1 })
  await expect.poll(()=>error.evaluate(element=>{
    const rect = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.bottom - 2))
  })).toBe(true)
  await expect(error.locator('xpath=ancestor::form')).toHaveAttribute('id','appearance')
  await page.screenshot({path:info.outputPath('erro-ao-aplicar-aparencia.png'),animations:'disabled'})
  await expect(accent).toHaveValue('#353b41')
  expect((await readSettings()).primaryColor).toBe(original.primaryColor)

  await button('Revisar logo').click()
  await expect(logo).toBeFocused()
  await logo.setInputFiles(await photo())
  await apply.click()
  const confirmation = page.getByRole('status').filter({ hasText:'Aparência aplicada.' })
  await expect(confirmation).toBeInViewport({ ratio:1 })
  await page.screenshot({path:info.outputPath('aparencia-aplicada.png'),animations:'disabled'})
  await expect(page.getByText('Alterações por aplicar')).toHaveCount(0)
  expect((await readSettings()).primaryColor).toBe('#353b41')
  await expect(page.locator('.favorite-list li')).toHaveCount(3)
})

pilot('mantém WhatsApp inválido, recupera colisão de endereço e preserva a cópia manual', async ({ page, storeId }) => {
  await page.goto('/admin/whatsapp')
  const number = page.getByLabel('Número com DDI e DDD')
  await number.fill('11999')
  await page.getByRole('button', { name:'Salvar WhatsApp' }).click()
  await expect(number).toHaveValue('11999')
  await expect(number).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('status').filter({ hasText:/Confira o número completo/ })).toBeVisible()
  await page.getByRole('button', { name:'Corrigir número' }).click()
  await expect(number).toBeFocused()
  await expect(page.getByRole('button', { name:'Testar número' })).toBeDisabled()
  await number.fill('+55 (11) 99999-9999')
  await page.getByRole('button', { name:'Salvar WhatsApp' }).click()
  await expect(page.getByRole('status').filter({ hasText:'WhatsApp salvo.' })).toBeVisible()
  await expect(page.getByRole('button', { name:'Testar número' })).toBeEnabled()

  const greeting = page.getByLabel('Saudação')
  await greeting.fill('Olá da loja')
  await page.route('**/admin/whatsapp', async route=>{
    if (route.request().method() !== 'POST') return route.continue()
    await route.fetch()
    await route.abort()
  })
  try {
    await page.getByRole('button', { name:'Salvar WhatsApp' }).click()
    await expect(page.getByRole('status').filter({ hasText:/conferir o que foi salvo antes de reenviar/i })).toBeVisible()
    await expect(greeting).toHaveValue('Olá da loja')
    expect((await prisma.storeSettings.findUniqueOrThrow({where:{storeId}})).whatsappGreeting).toBe('Olá da loja')
  } finally {
    await page.unroute('**/admin/whatsapp')
  }

  await page.goto('/admin')
  const card = page.getByRole('region', { name:'Loja piloto' })
  const publish = card.getByRole('button', { name:'Publicar vitrine' })
  await expect(publish).toBeDisabled()
  const address = page.getByLabel('Endereço da loja')
  const occupied = 'endereco-' + randomUUID()
  const neighbor = await prisma.user.create({ data:{
    name:'Outra loja', email:occupied+'@example.com', store:{create:{name:'Outra loja',slug:occupied}},
  } })
  const settings = page.getByRole('region', { name:'Configurações da vitrine' })
  const save = settings.getByRole('button', { name:'Salvar alterações' })
  const slug = occupied + '-2'
  try {
    await address.fill(occupied)
    await settings.getByRole('radio', { name:'Lista' }).check()
    await save.click()
    await expect(address).toHaveValue(occupied)
    await expect(settings.getByRole('status')).toHaveText('Esse endereço já está em uso.')
    await settings.getByRole('button', { name:'Usar /' + slug }).click()
    await expect(address).toBeFocused()
    await expect(address).toHaveValue(slug)
    await save.click()
    await expect(settings.getByRole('status')).toHaveText('Endereço e exibição salvos no rascunho.')
  } finally {
    await prisma.user.delete({where:{id:neighbor.id}})
  }
  await expect(card.getByText('/' + slug, { exact:true })).toBeVisible()

  const store = await prisma.store.findUniqueOrThrow({ where:{ id:storeId } })
  await prisma.user.update({ where:{ id:store.ownerId }, data:{ emailVerified:new Date() } })
  await prisma.product.create({ data:{ storeId, slug:'produto-teste', reference:'P1001', imageKey:'demo.svg' } })
  await page.reload()
  await publish.click()
  const publicLink = card.getByRole('link', { name:'Ver catálogo' })
  await expect(publicLink).toBeFocused()
  await expect(publicLink).toHaveAttribute('href','/' + slug)
  await expect(card.getByRole('status').filter({ hasText:'Vitrine publicada.' })).toBeVisible()
  await page.evaluate(()=>Object.defineProperty(navigator.clipboard, 'writeText', {
    value:async ()=>{ throw new DOMException('Acesso negado', 'NotAllowedError') },
  }))
  await card.getByRole('button', { name:'Copiar link' }).click()
  const manual = card.getByLabel('Endereço completo da vitrine')
  await expect(manual).toBeFocused()
  await expect(manual).toHaveValue(new URL('/' + slug, page.url()).href)
  await expect(manual).toHaveAttribute('readonly','')
  await expect(card.getByRole('status').filter({ hasText:'Copie o endereço abaixo' })).toBeVisible()

  await card.getByRole('button', { name:'Pausar vitrine' }).click()
  const publishAgain = card.getByRole('button', { name:'Republicar vitrine' })
  await expect(publishAgain).toBeFocused()
  await expect(card.getByRole('status').filter({ hasText:'Vitrine pausada.' })).toBeVisible()
  await expect(manual).toHaveCount(0)
  await publishAgain.click()
  await expect(publicLink).toBeFocused()
  await expect(card.getByRole('status').filter({ hasText:'Vitrine republicada.' })).toBeVisible()
  await expect(address).toHaveAttribute('readonly','')
})
