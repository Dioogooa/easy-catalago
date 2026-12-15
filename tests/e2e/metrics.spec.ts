import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
test.afterAll(() => prisma.$disconnect())

test('reativar, revisar mudanças e medir somente a escolha final', async ({ page, context }, info) => {
  const slug = 'atelier-colecao-arte-casa-' + randomUUID()
  const name = 'Ateliê Aurora · Coleção de peças artesanais e objetos para a casa'
  const email = slug + '@example.com'
  const password = 'Exemplo@123'
  const firstPublishedAt = new Date(Date.now() - 31 * 86400000)
  const owner = await prisma.user.create({ data: {
    name: 'Pessoa Teste', email, passwordHash: await hash(password, 10), emailVerified: new Date(),
    store: { create: { slug, firstPublishedAt, name,
      settings: { create: { whatsappNumber: '5511999999999' } },
      products: { create: [{ imageKey: 'demo.svg' }, { name: 'Maré', price: 0, imageKey: 'demo.svg' }] },
    } },
  }, include: { store: { include: { products: true } } } })
  const store = owner.store!
  const piece = store.products.find(p => !p.name)!
  const other = store.products.find(p => p.name)!
  const url = '/' + slug
  const clicks = () => prisma.catalogEvent.count({ where: { storeId: store.id, eventType: 'WHATSAPP_REDIRECT' } })
  const publication = page.getByRole('region',{name:'Publicação',exact:true})
  const activity = page.getByRole('region',{name:'Atividade da vitrine'})
  const summaryCounts = () => activity.locator('dd')
  try {
    await prisma.store.update({ where: { slug }, data: { publication: 'PUBLISHED' } })
    expect((await page.goto(url))?.status()).toBe(404)
    await page.goto('/login')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByText(/Prazo encerrado/)).toBeVisible()
    await expect(publication.getByRole('link',{name:'Ver catálogo'})).toHaveCount(0)
    await expect(activity).toHaveCount(0)
    execFileSync(process.execPath, ['--import', 'tsx', 'prisma/confirm-subscription.ts', slug,
      new Date(Date.now() + 5 * 86400000).toISOString()], {
      env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
    })
    await page.goto('/admin')
    await expect(activity.getByText('Últimos 7 dias',{exact:true})).toBeVisible()
    await expect(summaryCounts()).toHaveText(['0','0'])
    await expect(activity.getByText(/Compartilhe o link/)).toBeVisible()
    const viewport = page.viewportSize()!
    const narrow = viewport.width <= 780
    if (narrow) await page.setViewportSize({...viewport,width:320})
    if (narrow) {
      for (const [title,label] of [
        ['Atividade da vitrine','Ver métricas'],
        ['Produtos','Gerenciar produtos'],
        ['Categorias','Gerenciar categorias'],
        ['Meu perfil','Editar perfil'],
      ]) {
        const card = page.getByRole('region',{name:title,exact:true})
        const heading = (await card.getByRole('heading',{name:title}).boundingBox())!
        const action = (await card.getByRole('link',{name:label}).boundingBox())!
        const bounds = (await card.boundingBox())!
        expect(action.x).toBeGreaterThanOrEqual(heading.x+heading.width-1)
        expect(action.x+action.width).toBeLessThanOrEqual(bounds.x+bounds.width)
        expect(action.height).toBeGreaterThanOrEqual(44)
      }
    }
    const identity = page.getByRole('region',{name,exact:true})
    const open = publication.getByRole('link',{name:'Ver catálogo'})
    const copy = publication.getByRole('button',{name:'Copiar link'})
    await expect(identity.getByText(url,{exact:true})).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(viewport.width > 780 ? viewport.width : 320)
    await context.grantPermissions(['clipboard-read','clipboard-write'])
    await open.focus()
    await page.keyboard.press('Tab')
    await expect(copy).toBeFocused()
    await expect(copy).toHaveCSS('outline-style','solid')
    await expect(copy.locator('span')).toHaveCSS('animation-name','none')
    await page.keyboard.press('Enter')
    await expect(publication.locator('button [aria-live="polite"]')).toHaveText('Copiado')
    expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain(url)
    await page.evaluate(()=>{
      Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:async()=>{throw new Error('Cópia bloqueada')}})
    })
    await publication.getByRole('button',{name:/Copiado|Copiar link/}).press('Enter')
    await expect(publication.getByLabel('Endereço completo da vitrine')).toHaveValue(
      new URL(url,page.url()).href,{timeout:3000}
    )
    const [storefront] = await Promise.all([page.waitForEvent('popup'),open.press('Enter')])
    await expect(storefront.getByRole('heading',{name,exact:true})).toBeVisible()
    await storefront.close()
    await page.screenshot({path:info.outputPath('minha-loja.png'),fullPage:true,scale:'css'})
    if (narrow) {
      await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
      const nav = await page.getByRole('navigation',{name:'Navegação principal do painel'}).boundingBox()
      const lastLink = await page.getByRole('region',{name:'Meu perfil'}).getByRole('link',{name:'Editar perfil'}).boundingBox()
      expect(lastLink!.y + lastLink!.height).toBeLessThanOrEqual(nav!.y)
      await page.setViewportSize(viewport)
    }

    await page.goto(url)
    await expect(page.getByRole('link',{name:/Feito com/})).toHaveCount(0)
    await expect(page.locator('.hero-surface .hero-mark')).toHaveText('A')
    const add = page.getByRole('button', { name: /Adicionar Produto/ })
    const namedCard = page.locator('.front li').filter({ has: page.getByRole('button', { name: /Ver detalhes de Maré/ }) })
    await expect(namedCard.locator(':scope > div > span')).toHaveCount(0)
    await namedCard.getByRole('button', { name: /Ver detalhes/ }).click()
    const gallery = page.getByRole('dialog', { name: /Maré/ })
    await expect(gallery.getByRole('heading', { name: 'Maré', exact: true })).toBeVisible()
    await expect(gallery.getByText(/^Ref\./)).toHaveCount(0)
    const galleryReview = gallery.getByRole('button', { name: 'Ver pedido' })
    await expect(galleryReview).toHaveCount(0)
    await gallery.getByRole('button', { name: /Adicionar Maré/ }).click()
    await expect(galleryReview).toBeVisible()
    if ((page.viewportSize()?.width ?? 0) > 620) {
      const photo = await gallery.locator('.large').boundingBox()
      const action = await galleryReview.boundingBox()
      const quantity = await gallery.locator('.stepper').boundingBox()
      expect(action!.y + action!.height).toBeCloseTo(photo!.y + photo!.height)
      expect(action!.x + action!.width).toBeCloseTo(quantity!.x + quantity!.width)
    }
    await galleryReview.click()
    await expect(gallery).toBeHidden()
    const reviewDialog = page.getByRole('dialog', { name: 'Revise seu pedido' })
    await expect(reviewDialog.locator('.review-text')).toContainText('Maré')
    await reviewDialog.getByRole('button', { name: 'Voltar à vitrine' }).click()
    await expect(namedCard.getByRole('button', { name: /Ver detalhes/ })).toBeFocused()
    await namedCard.getByRole('button', { name: /Diminuir Maré/ }).click()
    const floatingChat = page.locator('.order-actions .chat')
    const requests: URL[] = []
    await page.route('https://wa.me/**', route => {
      requests.push(new URL(route.request().url()))
      return route.fulfill({ status: 204 })
    })
    await expect(floatingChat).toBeVisible()
    const emptyPosition = await floatingChat.boundingBox()
    const headerContact = page.getByRole('button', { name: 'Falar com a loja', exact: true })
    await prisma.storeSettings.update({ where: { storeId: store.id }, data: { whatsappNumber: '5531999999999' } })
    await floatingChat.click()
    await expect(page.locator('.floating-contact [role=status]')).toHaveText(/Atualize a vitrine/)
    await expect(page.locator('.contact-action [role=status]')).toBeEmpty()
    await add.click()
    await expect(page.locator('.order-bar')).toContainText('1 item')
    expect(requests).toHaveLength(0)
    await add.dblclick()
    await expect(page.locator('.order-bar')).toContainText('3 itens')
    await expect(page.locator('.orders > .order-announcement')).toHaveText('3 itens no pedido.')
    const decrease = page.locator('.front').getByRole('button', { name: /Diminuir Produto/ })
    await decrease.dblclick()
    await headerContact.click()
    await expect(page.locator('.contact-action [role=status]')).toHaveText(/Atualize a vitrine/)
    await expect(page.locator('.order-bar')).toContainText('1 item')
    expect(await clicks()).toBe(0)
    await prisma.storeSettings.update({ where: { storeId: store.id }, data: { whatsappNumber: '5511999999999' } })
    await expect(floatingChat).toHaveCount(0)
    await page.locator('.front').getByRole('button', { name: /Diminuir Produto/ }).click()
    await expect(floatingChat).toBeVisible()
    expect(await floatingChat.boundingBox()).toEqual(emptyPosition)
    await add.click()
    await page.getByRole('button', { name: /Adicionar Maré/ }).click()
    await page.getByRole('button', { name: 'Limpar carrinho' }).click()
    await expect(page.getByRole('button', { name: 'Ver pedido' })).toHaveCount(0)
    await page.reload()
    await expect(floatingChat).toBeVisible()
    await expect(page.getByRole('button', { name: 'Ver pedido' })).toHaveCount(0)
    await add.click()
    await page.goto('/admin/metricas')
    await expect(page.getByText('Sem visitas')).toBeVisible()
    await expect(page.getByText(/5 dias restantes/)).toBeVisible()
    const cookies = await context.cookies()
    await context.clearCookies()
    await page.goto(url)
    await add.click()
    await page.getByRole('button', { name: /Adicionar Maré/ }).click()
    await expect.poll(() => prisma.catalogEvent.count({
      where: { storeId: store.id, eventType: 'ADD_TO_CART' },
    })).toBeGreaterThan(0)
    await page.reload()
    const review = page.getByRole('button', { name: 'Ver pedido' })
    await review.click()
    const dialog = page.getByRole('dialog')
    const proceed = dialog.getByRole('button', { name: 'Continuar no WhatsApp' })
    const text = dialog.locator('.review-text')
    await expect(text).toContainText('Subtotal dos itens com preço')
    await expect(text).toContainText('0,00')
    expect(await clicks()).toBe(0)

    const note = 'Azul & branco + café? #2'
    await dialog.getByLabel(/Observação/).fill(note)
    await prisma.product.update({ where: { id: piece.id }, data: { price: 10.5 } })
    const delayed = '**/' + slug
    let finishCheck!: () => void
    const holdCheck = new Promise<void>(resolve => { finishCheck = resolve })
    await page.route(delayed, async route => {
      if (route.request().headers()['next-action'] && route.request().postData()?.includes(piece.reference)) {
        await holdCheck
      }
      await route.continue()
    })
    try {
      await proceed.click()
      await expect(dialog.getByText('Conferindo o pedido…')).toBeVisible()
      await expect(proceed).toBeDisabled()
      await page.keyboard.press('Escape')
      await expect(dialog).toBeVisible()
    } finally {
      finishCheck()
    }
    await expect(dialog.getByText(/A loja atualizou/)).toBeVisible()
    await page.unroute(delayed)
    await expect(text).toContainText('21,00')
    expect(await clicks()).toBe(0)
    await prisma.storeSettings.update({ where: { storeId: store.id }, data: { whatsappNumber: '5521999999999' } })
    await proceed.click()
    await expect(dialog.getByText(/5521999999999/)).toBeVisible()
    expect(await clicks()).toBe(0)
    await prisma.product.update({ where: { id: other.id }, data: { status: 'INACTIVE' } })
    await proceed.click()
    await expect(dialog.getByText(/Indisponível. Remova/)).toBeVisible()
    await dialog.getByRole('button', { name: 'Remover ' + other.reference }).click()
    await expect(text).toContainText(note)
    await context.grantPermissions(['clipboard-read','clipboard-write'])
    await dialog.getByRole('button', { name: 'Copiar mensagem' }).click()
    await expect(dialog.getByText('Mensagem copiada.')).toBeVisible()
    await expect(dialog.getByText(/A loja atualizou/)).toBeVisible()
    expect(await clicks()).toBe(0)
    const longNote = 'á'.repeat(600)
    await dialog.getByLabel(/Observação/).fill(longNote)
    await expect(dialog.getByText(/Pedido longo/)).toBeVisible()
    await dialog.getByRole('button', { name: 'Copiar mensagem' }).click()
    await expect(dialog.getByText('Mensagem copiada.')).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(longNote)
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
    })
    await dialog.getByRole('button', { name: 'Copiada' }).click()
    await expect(dialog.getByText(/Selecione e copie a mensagem/)).toBeVisible()
    await expect(dialog.getByText(/A loja atualizou/)).toBeVisible()
    await expect(text).toContainText(longNote)
    expect(await clicks()).toBe(0)
    await page.screenshot({ path: info.outputPath('revisao.png'), scale: 'css' })

    expect(requests).toHaveLength(0)
    await dialog.getByRole('button', { name: 'Abrir conversa para colar' }).click()
    await expect.poll(() => requests.length).toBe(1)
    await expect(dialog.getByText(/A loja atualizou/)).toHaveCount(0)
    expect(requests[0]!.pathname).toBe('/5521999999999')
    expect(requests[0]!.search).toBe('')
    expect(await clicks()).toBe(1)
    requests.length = 0
    await dialog.getByLabel(/Observação/).fill(note)
    for (let i = 1; i <= 2; i++) {
      await proceed.click()
      await expect.poll(() => requests.length).toBe(i)
      expect(await clicks()).toBe(1)
    }
    expect(requests[0]!.pathname).toBe('/5521999999999')
    expect(requests[0]!.searchParams.get('text')).toContain(note)
    expect(requests[0]!.searchParams.get('text')).toContain(piece.reference)
    const events = await prisma.catalogEvent.findMany({ where: { storeId: store.id } })
    expect(events.every(e => e.metadata === null && e.productId === null)).toBe(true)

    await context.addCookies(cookies)
    await page.goto('/admin')
    await expect(activity.getByText('Sessões com visita',{exact:true})).toBeVisible()
    await expect(activity.getByText('Sessões com clique no WhatsApp',{exact:true})).toBeVisible()
    await expect(summaryCounts()).toHaveText(['1','1'])
    await activity.getByRole('link',{name:'Ver métricas'}).click()
    await expect(page).toHaveURL(/dias=7/)
    await expect(page.locator('.dial')).toHaveText('100%')
    await expect(page.locator('.stage strong')).toHaveText(['1','1','1'])
    await page.screenshot({ path: info.outputPath('metricas.png'), fullPage: true, scale: 'css' })
    await expect(page.getByRole('link',{name:'7 dias',exact:true})).toHaveAttribute('aria-current','page')
    await page.getByRole('link',{name:/Gerenciar publicação e link/}).click()
    await expect(summaryCounts()).toHaveText(['1','1'])
    await page.getByRole('button',{name:'Pausar vitrine'}).click()
    await expect(page.getByRole('button',{name:'Republicar vitrine'})).toBeEnabled()
    await expect(summaryCounts()).toHaveText(['1','1'])
    await prisma.catalogEvent.deleteMany({where:{storeId:store.id,eventType:'CATALOG_VIEW'}})
    await page.reload()
    await expect(summaryCounts()).toHaveText(['0','1'])
    await expect(activity.getByText(/Compartilhe o link/)).toHaveCount(0)
    await prisma.catalogEvent.deleteMany({where:{storeId:store.id,eventType:'WHATSAPP_REDIRECT'}})
    await page.reload()
    await expect(summaryCounts()).toHaveText(['0','0'],{timeout:3000})
    await prisma.catalogEvent.deleteMany({where:{storeId:store.id}})
    await page.reload()
    await expect(activity).toHaveCount(0)
    expect((await prisma.store.findUniqueOrThrow({ where: { slug } })).firstPublishedAt).toEqual(firstPublishedAt)
  } finally {
    await prisma.user.delete({ where: { id: owner.id } })
  }
})
