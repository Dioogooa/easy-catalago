import { randomUUID } from 'node:crypto'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
test.afterAll(() => prisma.$disconnect())

const categoriesPath = (url: URL) => url.pathname === '/admin/categorias'

async function holdCategoryResponse(page: Page) {
  const response = Promise.withResolvers<void>()
  await page.unroute(categoriesPath)
  await page.route(categoriesPath, async route => {
    const headers = route.request().headers()
    if (headers.rsc === '1' && !headers['next-router-prefetch'] && !headers['next-router-segment-prefetch']) {
      await response.promise
    }
    await route.continue()
  })
  return response.resolve
}

async function observeNavigation(link: Locator) {
  await link.evaluate(element => {
    const root = document.documentElement
    delete root.dataset.navigationMs
    delete root.dataset.navigationFlash
    const status = element.querySelector('[role="status"]')!
    element.addEventListener('click', () => {
      const start = performance.now()
      const observer = new MutationObserver(() => {
        if (status.textContent) root.dataset.navigationFlash = 'true'
        if (document.querySelector('main h1')?.textContent === 'Categorias') {
          root.dataset.navigationMs = String(Math.round(performance.now() - start))
          observer.disconnect()
        }
      })
      observer.observe(document.body, { childList:true, subtree:true, characterData:true })
    }, { capture:true, once:true })
  })
}

test('mantém a navegação do painel utilizável enquanto a seção carrega', async ({page}, info) => {
  const id = randomUUID()
  const email = `${id}@example.test`
  const password = 'Exemplo@123'
  const owner = await prisma.user.create({ data: {
    name: 'Pessoa Teste', email, passwordHash: await hash(password, 10), emailVerified: new Date(),
    store: { create: { slug: `teste-navegacao-${id}`, name: 'Loja Teste', categories: {
      create: Array.from({ length:25 }, (_, position) => ({ name:`Categoria ${position}`, slug:`categoria-${position}`, position })),
    } } },
  } })

  try {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(() => Object.defineProperty(document, 'startViewTransition', { value: undefined }))
    await page.goto('/login')
    await page.getByRole('button', {name:'Mostrar senha', exact:true}).press('Enter')
    await page.getByRole('button', {name:'Ocultar senha', exact:true}).press('Enter')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', {exact:true}).fill(password)
    await page.getByRole('button', {name:'Entrar'}).click()
    await expect(page).toHaveURL(/\/admin$/)
    const direct = await page.goto('/admin/produtos')
    expect(direct?.status()).toBe(200)
    expect(await direct?.text()).toContain('<h1>Produtos</h1>')

    const narrow = (page.viewportSize()?.width ?? 1280) <= 780
    const nav = page.getByRole('navigation', { name: narrow ? 'Navegação principal do painel' : 'Painel', exact:true })
    const products = nav.getByRole('link', {name:'Produtos', exact:true})
    const categories = page.getByRole(narrow ? 'main' : 'navigation', narrow ? {} : { name:'Painel', exact:true })
      .getByRole('link', { name:'Categorias', exact:true })
    const status = categories.getByRole('status')
    const categoryHeading = page.getByRole('heading', { name:'Categorias', exact:true })
    const productHeading = page.getByRole('heading', { name:'Produtos', exact:true })
    const navNode = await nav.elementHandle()
    const root = page.locator('html')
    const toggle = page.getByRole('button', {name:'Menu do painel', exact:true})
    const submenuCategories = page.getByRole('navigation', {name:'Painel', exact:true})
      .getByRole('link', {name:'Categorias', exact:true})

    if (narrow) await toggle.press('Enter')
    const coldLink = narrow ? submenuCategories : categories
    const coldStatus = coldLink.getByRole('status')
    const releaseSlow = await holdCategoryResponse(page)
    await observeNavigation(coldLink)
    try {
      await coldLink.press('Enter')
      await expect(coldStatus).toHaveText('Carregando seção do painel…')
      await expect(coldLink).toBeFocused()
      expect(await coldStatus.evaluate(node => getComputedStyle(node, '::after').animationName)).toBe('none')
      await expect(page).toHaveURL(/\/admin\/produtos$/)
      await expect(products).toHaveAttribute('aria-current','page')
    } finally {
      releaseSlow()
    }
    await expect(categoryHeading).toBeVisible()
    if (narrow) {
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      await expect(toggle).toBeFocused()
    }
    const coldMs = Number(await root.getAttribute('data-navigation-ms'))
    expect(coldMs).toBeGreaterThanOrEqual(150)
    await page.getByRole('button', { name:'Categoria 0', exact:true }).click()
    await expect(page.getByRole('heading', { name:'Editar categoria', exact:true })).toBeVisible()
    await page.getByRole('button', {name:'Voltar para categorias', exact:true}).click()
    if (narrow) await expect(products).toHaveAttribute('aria-current', 'location')
    else await expect(products).not.toHaveAttribute('aria-current')
    expect(await navNode?.evaluate(node => node.isConnected)).toBe(true)

    const categoryScroll = await page.evaluate(() => {
      window.scrollTo(0, 450)
      return window.scrollY
    })
    expect(categoryScroll).toBeGreaterThan(0)
    await page.goBack()
    await expect(productHeading).toBeVisible()
    await expect(products).toHaveAttribute('aria-current','page')
    await page.goForward()
    await expect(categoryHeading).toBeVisible()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(categoryScroll)
    await products.press('Enter')
    await expect(productHeading).toBeVisible()
    await expect(products).toBeFocused()

    await observeNavigation(categories)
    await categories.press('Enter')
    await expect(categoryHeading).toBeVisible()
    const revisitMs = await root.getAttribute('data-navigation-ms')
    expect(revisitMs).not.toBeNull()
    expect(await root.getAttribute('data-navigation-flash')).toBeNull()
    expect(await navNode?.evaluate(node => node.isConnected)).toBe(true)
    await info.attach('tempos-de-navegacao', { body: JSON.stringify({coldComAtrasoMs:coldMs, revisitaMs:Number(revisitMs)}), contentType:'application/json' })

    await page.goto('/admin/produtos')
    const hiddenFilter = page.getByRole('button', {name:'Ocultos', exact:true})
    await hiddenFilter.press('Enter')
    await expect(hiddenFilter).toHaveAttribute('aria-pressed', 'true')
    await expect(categories.locator('[role="status"]')).toHaveAttribute('data-visible', 'false')
    const releaseInterrupted = await holdCategoryResponse(page)
    try {
      if (narrow) {
        await toggle.press('Enter')
        await submenuCategories.press('Enter')
        await expect(submenuCategories.getByRole('status')).toHaveText('Carregando seção do painel…')
        await expect(submenuCategories).toBeFocused()
        await submenuCategories.press('Escape')
        await expect(toggle).toBeFocused()
      } else {
        await categories.press('Enter')
        await expect(status).toHaveText('Carregando seção do painel…')
      }
      await nav.getByRole('link', {name:'Aparência', exact:true}).press('Enter')
      await expect(page).toHaveURL(/\/admin\/aparencia$/)
    } finally {
      releaseInterrupted()
    }
    await expect(categoryHeading).toHaveCount(0)
    await expect(page.getByText('Carregando seção do painel…')).toHaveCount(0)
    await expect(nav.getByRole('link', {name:'Aparência', exact:true})).toHaveAttribute('aria-current','page')

    await page.goto('/admin/secao-inexistente')
    await expect(page.getByRole('heading', {name:'Página indisponível', exact:true})).toBeVisible()
  } finally {
    await prisma.user.delete({ where: { id:owner.id } })
  }
})
