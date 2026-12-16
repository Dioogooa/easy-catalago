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

  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      const card = document.querySelector('article[data-tone="success"][data-state="open"]')
      if (!card) return
      const transform = getComputedStyle(card).transform
      if (transform !== 'none' && new DOMMatrix(transform).m41 > 20) {
        document.documentElement.dataset.toastEntered = 'true'
        observer.disconnect()
      }
    })
    observer.observe(document.body, { childList: true, attributes: true, subtree: true })
  })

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
  const toast = page.getByRole('article', { name: 'Produto cadastrado' })
  await expect(toast).toBeInViewport()
  await expect(page.locator('html')).toHaveAttribute('data-toast-entered', 'true')
  await expect(toast).toHaveCSS('transform', 'none')
  const bounds = (await toast.boundingBox())!
  const viewport = page.viewportSize()!
  expect(viewport.width - bounds.x - bounds.width).toBeCloseTo(isMobile ? 12 : 24, 0)
  if (isMobile) {
    const nav = (await page.getByRole('navigation', { name: 'Navegação principal do painel' }).boundingBox())!
    expect(bounds.y + bounds.height).toBeLessThan(nav.y)
  } else {
    expect(viewport.height - bounds.y - bounds.height).toBeCloseTo(24, 0)
  }
  await toast.screenshot({ path: info.outputPath('produto-cadastrado.png') })

  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await page.getByRole('button', { name: 'Ver produto' }).click()
  await page.getByLabel('Nome do produto').fill('Peça revisada')
  await page.getByRole('button', { name: 'Salvar produto' }).click()
  const updated = page.getByRole('status').filter({ hasText: /Alterações do produto salvas/ })
  await expect(updated).toHaveText('Alterações do produto salvas · Ref. ' + saved.reference)
  const reducedToast = page.getByRole('article', { name: 'Alterações do produto salvas' })
  await expect(reducedToast).toHaveCSS('transform', 'none')
  const close = reducedToast.getByRole('button', { name: 'Fechar notificação' })
  await close.focus()
  await close.press('Enter')
  await expect(updated).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Produtos', exact: true })).toBeFocused()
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
  const rejected = page.getByRole('article', { name: 'Não foi possível salvar' })
  await expect(rejected).toBeInViewport()
  await expect(rejected).toContainText(/Use uma foto/)
  await expect(rejected).toHaveCSS('transform', 'none')
  const slidingOut = await rejected.evaluate(async element => {
    element.querySelector<HTMLButtonElement>('[aria-label="Fechar notificação"]')!.click()
    return await new Promise<boolean>(resolve => {
      const sample = () => {
        if (!element.isConnected) return resolve(false)
        const transform = getComputedStyle(element).transform
        if (element.inert && transform !== 'none' && new DOMMatrix(transform).m41 > 6) return resolve(true)
        requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
  })
  expect(slidingOut).toBe(true)
  await expect(rejected).toHaveCount(0)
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
  const uncertain = page.getByRole('article', { name: 'Confira a gravação' })
  await expect(uncertain).toBeInViewport()
  await expect(uncertain).toContainText(/confirmar se o produto foi salvo/)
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
