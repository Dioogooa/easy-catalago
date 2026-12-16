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

pilot('confirma a exclusão de categoria com movimento e preserva o produto', async ({ page, storeId, isMobile }, info) => {
  const category = await prisma.category.create({ data: { storeId, slug: 'acessorios', name: 'Acessórios' } })
  const product = await prisma.product.create({ data: { storeId, categoryId: category.id, name: 'Bolsa', imageKey: 'demo.svg' } })
  await page.setViewportSize(isMobile ? { width: 390, height: 850 } : { width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/admin/categorias')

  const actions = page.getByRole('group', { name: 'Ações de Acessórios' })
  const trigger = actions.getByRole('button', { name: 'Excluir categoria' })
  const dialog = page.getByRole('alertdialog', { name: 'Excluir “Acessórios”?' })
  const card = page.locator('.delete-confirmation-card')
  const cancel = dialog.getByRole('button', { name: 'Cancelar' })
  const confirm = dialog.getByRole('button', { name: 'Excluir categoria' })

  let requests = 0
  await page.route('**/admin/categorias', async route => {
    if (route.request().method() === 'POST') requests++
    await route.continue()
  })

  await page.evaluate(minimum => {
    const dialog = document.querySelector('dialog[role="alertdialog"]')!
    const observer = new MutationObserver(() => {
      const card = dialog.querySelector('.delete-confirmation-card')
      if (!card) return
      const transform = getComputedStyle(card).transform
      if (transform !== 'none' && new DOMMatrix(transform).m42 >= minimum) {
        document.documentElement.dataset.categoryDeleteEntrance = 'visible'
        observer.disconnect()
      }
    })
    observer.observe(dialog, { attributes: true, childList: true, subtree: true })
  }, isMobile ? 50 : 22)
  await trigger.click()
  await expect(cancel).toBeFocused()
  await expect(dialog).toHaveAccessibleDescription(/ficará sem categoria e continuará na loja/)
  await expect(page.locator('html')).toHaveAttribute('data-category-delete-entrance', 'visible')
  await expect(card).toHaveCSS('transform', 'none')
  await page.screenshot({ path: info.outputPath('confirmacao-excluir-categoria.png'), scale: 'css' })

  await page.keyboard.press('Tab')
  await expect(confirm).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expect(cancel).toBeFocused()
  const visibleExit = await card.evaluate(element => {
    element.querySelector<HTMLButtonElement>('button')!.click()
    return new Promise<boolean>(resolve => {
      const sample = () => {
        if (!element.isConnected) return resolve(false)
        const transform = getComputedStyle(element).transform
        if (element.inert && transform !== 'none' && new DOMMatrix(transform).m42 > 8) {
          return resolve(element.closest('dialog')!.open)
        }
        requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
    })
  })
  expect(visibleExit).toBe(true)
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await trigger.press('Enter')
  await expect(cancel).toBeFocused()
  await expect(card).toHaveCSS('transform', 'none')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  expect(requests).toBe(0)
  expect((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).categoryId).toBe(category.id)

  await trigger.click()
  await expect(cancel).toBeFocused()
  await confirm.evaluate(button => {
    button.click()
    button.click()
  })
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Categorias', exact: true })).toBeFocused()
  await expect(actions).toHaveCount(0)
  await expect(page.getByRole('article', { name: 'Categoria excluída' })).toContainText('Os produtos continuam na loja, sem categoria.')
  expect(requests).toBe(1)
  expect(await prisma.category.findUnique({ where: { id: category.id } })).toBeNull()
  expect(await prisma.product.findUnique({ where: { id: product.id } })).toMatchObject({ categoryId: null, name: 'Bolsa' })
})

pilot('confirma exclusão em lote pelo total selecionado e mantém a proteção da vitrine', async ({ page, storeId, isMobile }, info) => {
  const [first, second, remaining] = await Promise.all(
    ['Bolsa de teste', 'Carteira de teste', 'Pulseira de teste'].map(name =>
      prisma.product.create({ data: { storeId, name, imageKey: 'demo.svg' } })
    )
  )
  await prisma.store.update({ where: { id: storeId }, data: {
    owner: { update: { emailVerified: new Date() } },
    settings: { update: { whatsappNumber: '5511999999999' } },
  } })
  await prisma.store.update({ where: { id: storeId }, data: { publication: 'PUBLISHED' } })
  await page.setViewportSize(isMobile ? { width: 390, height: 850 } : { width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()

  const search = page.getByRole('searchbox', { name: 'Buscar por nome ou referência' })
  const actions = page.getByRole('group', { name: 'Ações para produtos selecionados' })
  const trigger = actions.getByRole('button', { name: 'Excluir produtos' })
  const dialog = page.getByRole('alertdialog')
  const card = page.locator('.delete-confirmation-card')
  const cancel = dialog.getByRole('button', { name: 'Cancelar' })
  await page.getByRole('button', { name: 'Selecionar', exact: true }).click()
  await page.getByRole('checkbox', { name: 'Selecionar Bolsa de teste' }).check()
  await page.getByRole('checkbox', { name: 'Selecionar Carteira de teste' }).check()
  await search.fill('Bolsa de teste')

  let requests = 0
  await page.route('**' + productsPath, async route => {
    if (route.request().method() === 'POST') requests++
    await route.continue()
  })

  await trigger.click()
  await expect(dialog).toHaveAccessibleName('Excluir 2 produtos?')
  await expect(dialog).toHaveAccessibleDescription(/exclusão é permanente.*1 produto da seleção está fora dos resultados atuais/)
  await expect(cancel).toBeFocused()
  await expect(card).toHaveCSS('transform', 'none')
  await page.screenshot({ path: info.outputPath('confirmacao-excluir-produtos.png'), scale: 'css' })

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
  await expect(actions.getByRole('status')).toContainText('2 selecionados · 1 fora dos resultados')
  await expect(search).toHaveValue('Bolsa de teste')
  expect(requests).toBe(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await trigger.click()
  await expect(cancel).toBeFocused()
  await expect(card).toHaveCSS('transform', 'none')
  await dialog.getByRole('button', { name: 'Excluir produtos' }).evaluate(button => {
    button.click()
    button.click()
  })
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Produtos', exact: true })).toBeFocused()
  await expect(page.getByRole('status').filter({ hasText: 'Ação aplicada aos produtos selecionados.' })).toBeVisible()
  expect(requests).toBe(1)
  expect(await prisma.product.findMany({ where: { id: { in: [first.id, second.id] } } })).toHaveLength(0)
  expect(await prisma.product.count({ where: { id: remaining.id } })).toBe(1)

  await search.clear()
  await page.getByRole('checkbox', { name: 'Selecionar Pulseira de teste' }).check()
  await trigger.click()
  await expect(dialog).toHaveAccessibleName('Excluir 1 produto?')
  await dialog.getByRole('button', { name: 'Excluir produto', exact: true }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('status').filter({ hasText: 'Mantenha ao menos um produto visível' })).toBeVisible()
  await expect(page.getByRole('checkbox', { name: 'Selecionar Pulseira de teste' })).toBeChecked()
  expect(requests).toBe(2)
  expect(await prisma.product.count({ where: { id: remaining.id } })).toBe(1)
})

pilot('mostra o resultado de categorias em toasts e mantém o formulário após erro', async ({ page, storeId, isMobile }, info) => {
  await prisma.category.create({data:{storeId,name:'Categoria inicial',slug:'inicial'}})
  await page.setViewportSize(isMobile ? { width: 390, height: 850 } : { width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/admin/categorias')
  const name = page.getByLabel('Nome da categoria')
  const submit = page.getByRole('button', { name: 'Criar categoria' })
  await name.fill('   ')
  await submit.click()
  const error = page.getByRole('article', { name: 'Não foi possível concluir a ação' })
  await expect(error).toContainText('Informe o nome.')
  await expect(name).toHaveValue('   ')
  await expect(error).toHaveAttribute('data-tone', 'error')
  const close = error.getByRole('button', { name: 'Fechar notificação' })
  await close.focus()
  await close.press('Enter')
  await expect(page.getByRole('heading', { name: 'Categorias', exact: true })).toBeFocused()

  const gate = Promise.withResolvers<void>()
  await page.route('**/admin/categorias', async route => {
    if (route.request().method() === 'POST') await gate.promise
    await route.continue()
  })
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      const toast = document.querySelector('article[data-tone="success"][data-state="open"]')
      if (!toast) return
      const transform = getComputedStyle(toast).transform
      if (transform !== 'none' && new DOMMatrix(transform).m41 > 20) {
        document.documentElement.dataset.categoryToastEntered = 'true'
        observer.disconnect()
      }
    })
    observer.observe(document.body, {attributes:true,childList:true,subtree:true})
  })
  await name.fill('Acessórios')
  await submit.click()
  const toast = page.getByRole('article', { name: 'Categoria criada' })
  try {
    await expect(submit).toBeDisabled()
    await expect(toast).toHaveCount(0)
  } finally {
    gate.resolve()
  }
  await expect(toast).toContainText('Acessórios')
  await expect(page.locator('html')).toHaveAttribute('data-category-toast-entered', 'true')
  await expect(toast).toHaveCSS('transform', 'none')
  await expect(name).toHaveValue('')
  await expect(page.getByRole('status').filter({hasText:'Categoria criada · Acessórios'})).toHaveCount(1)
  await toast.screenshot({path:info.outputPath('categoria-criada.png')})

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('group',{name:'Ações de Acessórios'}).getByRole('button',{name:'Mover para cima'}).click()
  const moved = page.getByRole('article',{name:'Posição da categoria atualizada'})
  await expect(moved).toContainText('Acessórios')
  await expect(moved).toHaveCSS('transform', 'none')
  await expect(page.getByRole('region',{name:'Lista de categorias'}).getByRole('heading'))
    .toHaveText(['Acessórios','Categoria inicial'])
})
