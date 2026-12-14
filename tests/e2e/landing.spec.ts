import { test, expect } from '@playwright/test'

const sections = [
  ['Exemplo', 'exemplo', 'Da vitrine à mensagem'],
  ['Como funciona', 'como-funciona', 'Do cadastro ao primeiro link.'],
  ['Recursos', 'recursos', 'Uma vitrine com a sua marca.'],
  ['Preço', 'preco', 'Comece com 30 dias grátis.'],
  ['Dúvidas', 'duvidas', 'Perguntas frequentes'],
] as const

test('pular para o conteúdo pelo teclado e manter o foco visível', async ({page})=>{
  const width = page.viewportSize()!.width < 900 ? 390 : 1440
  await page.setViewportSize({...page.viewportSize()!,width})
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link',{name:'Pular para o conteúdo'})
  await expect(skip).toBeFocused()
  await expect(skip).toHaveCSS('outline-style','solid')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
})

test('encontrar navegação e contato no rodapé', async ({page})=>{
  if (page.viewportSize()!.width < 950) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/')
  const footer = page.getByRole('contentinfo')
  await expect(footer.getByRole('link',{name:'Easy Catálogo'})).toHaveAttribute('href','/')
  const navigation = footer.getByRole('navigation',{name:'Explore'})
  for (const [label,id] of sections) {
    await expect(navigation.getByRole('link',{name:label,exact:true})).toHaveAttribute('href','#'+id)
  }
  const contact = await page.getByRole('link',{name:'Fale conosco pelo WhatsApp'}).getAttribute('href')
  expect(contact).toMatch(/^https:\/\/wa\.me\/\d+$/)
  await expect(footer.getByRole('link',{name:'Abrir conversa no WhatsApp'})).toHaveAttribute('href',contact!)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('abrir as perguntas pelo teclado e encontrar o cadastro na seção', async ({page})=>{
  const mobile = page.viewportSize()!.width < 800
  if (mobile) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#duvidas')
  const faq = page.getByRole('region',{name:'Perguntas frequentes'})
  const questions = faq.locator('summary')
  await expect(questions).toHaveText([
    'Quando começa meu teste?',
    'Meu cliente precisa criar conta?',
    'Posso cadastrar um produto sem preço?',
    'Como recebo o pedido e combino o pagamento?',
    'O que acontece quando o teste termina?',
  ])
  const first = questions.first()
  const heading = (await faq.getByRole('heading',{level:2}).boundingBox())!
  const question = (await first.boundingBox())!
  if (mobile) expect(heading.y).toBeLessThan(question.y)
  else expect(heading.x+heading.width).toBeLessThan(question.x)
  const answer = faq.getByText(/Os 30 dias grátis começam/)
  await expect(answer).toBeHidden()
  await first.focus()
  await page.keyboard.press('Enter')
  await expect(answer).toBeVisible()
  await page.keyboard.press('Space')
  await expect(answer).toBeHidden()
  const closing = faq.getByRole('link',{name:'Criar minha loja'})
  await expect(closing).toHaveAttribute('href','/cadastro')
  const action = (await closing.boundingBox())!
  expect(action.y).toBeGreaterThan((await questions.last().boundingBox())!.y)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('comparar o plano Free com a mensalidade e o teste do Pro', async ({page})=>{
  if (page.viewportSize()!.width < 700) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#preco')
  const pricing = page.getByRole('region',{name:'Comece com 30 dias grátis.'})
  const free = pricing.getByRole('article',{name:'Plano Free'})
  await expect(free).toContainText('Em preparação')
  await expect(free).toContainText('Até 10 produtos')
  await expect(free).toContainText('Até 2 categorias')
  const freeInfo = free.getByRole('button',{name:'Sobre o plano Free'})
  await freeInfo.click()
  await expect(freeInfo).toHaveAttribute('aria-expanded','true')
  await expect(free.getByText(/O Free ainda está em preparação/)).toBeVisible()
  await freeInfo.click()
  await expect(freeInfo).toHaveAttribute('aria-expanded','false')
  const pro = pricing.getByRole('article',{name:'Plano Pro'})
  const freeBox = (await free.boundingBox())!
  const proBox = (await pro.boundingBox())!
  if (page.viewportSize()!.width < 620) expect(proBox.y).toBeLessThan(freeBox.y)
  else expect(proBox.x).toBeLessThan(freeBox.x)
  await expect(pro).toContainText('R$ 34,90 por mês por loja')
  const monthly = pricing.getByRole('radio',{name:'Mensal'})
  const annual = pricing.getByRole('radio',{name:'Anual'})
  await expect(monthly).toBeChecked()
  await monthly.focus()
  await page.keyboard.press('ArrowRight')
  await expect(annual).toBeChecked()
  await expect(pro).toContainText('R$ 349,90 por ano por loja')
  await page.keyboard.press('ArrowLeft')
  await expect(pro).toContainText('R$ 34,90 por mês por loja')
  await expect(pro).toContainText('30 dias grátis a partir da primeira publicação')
  await expect(pro.getByRole('link',{name:'Criar minha loja'})).toHaveAttribute('href','/cadastro')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('navegar pelas âncoras com o cabeçalho fixo', async ({page})=>{
  const mobile = page.viewportSize()!.width<=980
  if (mobile) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/')
  const header = page.getByRole('banner')
  const nav = header.getByRole('navigation',{name:'Seções da página inicial'})
  const menu = header.getByRole('button',{name:'Menu da página inicial'})
  const logo = header.getByRole('img',{name:'Easy Catálogo'})
  await expect(logo).toBeVisible()

  if (mobile) {
    await expect(nav).toBeHidden()
    await menu.click()
    await nav.getByRole('link',{name:'Exemplo'}).focus()
    await page.keyboard.press('Escape')
    await expect(menu).toBeFocused()
    await expect(menu).toHaveAttribute('aria-expanded','false')
  }

  for (const [label,id,title] of sections) {
    if (mobile) await menu.click()
    const link = nav.getByRole('link',{name:label,exact:true})
    await expect(link).toHaveAttribute('href','#'+id)
    await link.click()
    await expect(page).toHaveURL(new RegExp('#'+id+'$'))
    const heading = page.getByRole('heading',{name:title,exact:true,level:2})
    await expect(heading).toBeInViewport()
    await expect.poll(async ()=>{
      const headerBox = (await header.boundingBox())!
      const headingBox = (await heading.boundingBox())!
      return Math.abs(headerBox.y)<1 && headingBox.y>=headerBox.y+headerBox.height-1
    }).toBe(true)
    if (mobile) {
      await expect(nav).toBeHidden()
      await expect(heading).toBeFocused()
    }
  }

  const brand = header.getByRole('link',{name:'Easy Catálogo'})
  await brand.click()
  await expect(page).toHaveURL(/\/$/)
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0)
  await page.evaluate(()=>scrollTo(0,400))
  await expect(header).toHaveAttribute('data-scrolled','true')
  await brand.click()
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0)
  await expect(header).toHaveAttribute('data-scrolled','false')

  const account = header.getByRole('link',{name:'Entrar',exact:true})
  await expect(account).toHaveAttribute('href','/login')
  await account.click()
  await expect(page).toHaveURL(/\/login$/)
})

test('dissolver a superfície do cabeçalho sem alterar sua altura', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/')
  const header = page.getByRole('banner')
  const height = (await header.boundingBox())!.height
  const catalog = page.locator('.home-catalog-window')
  await expect(catalog).toHaveCSS('animation-name','home-catalog-arrive')
  const surface = () => header.evaluate(element=>{
    const style = getComputedStyle(element,'::before')
    return {opacity:style.opacity,duration:style.transitionDuration,divider:style.boxShadow}
  })

  await expect.poll(async()=>(await surface()).opacity).toBe('0')
  await page.evaluate(()=>scrollTo(0,350))
  await expect(header).toHaveAttribute('data-scrolled','true')
  expect(await surface()).toMatchObject({opacity:'1',duration:'0s'})
  expect((await surface()).divider).not.toBe('none')
  expect((await header.boundingBox())!.y).toBe(0)
  expect((await header.boundingBox())!.height).toBe(height)
  await expect(header.getByRole('link',{name:'Entrar'})).toBeVisible()

  await page.evaluate(()=>scrollTo(0,0))
  await expect(header).toHaveAttribute('data-scrolled','false')
  expect(parseFloat((await surface()).duration)).toBeGreaterThan(0)
  await expect.poll(async()=>(await surface()).opacity).toBe('0')

  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(catalog).toHaveCSS('animation-name','none')
  await expect(page.locator('.home-message-outline')).toBeHidden()
  await page.evaluate(()=>scrollTo(0,350))
  await expect(header).toHaveAttribute('data-scrolled','true')
  expect(await surface()).toMatchObject({opacity:'1',duration:'0s'})
  await page.evaluate(()=>scrollTo(0,0))
  await expect(header).toHaveAttribute('data-scrolled','false')
  expect(await surface()).toMatchObject({opacity:'0',duration:'0s'})
  expect((await header.boundingBox())!.height).toBe(height)
})

test('mostrar na abertura a mesma loja e peças da demonstração', async ({page})=>{
  const mobile = page.viewportSize()!.width <= 760
  if (mobile) await page.setViewportSize({...page.viewportSize()!,width:390})
  await page.goto('/')
  const hero = page.getByRole('region',{name:/Sua vitrine online/})
  const heading = hero.getByRole('heading',{level:1,name:/Sua vitrine online\. Seus pedidos no WhatsApp\./})
  const create = hero.getByRole('link',{name:'Criar minha loja'})
  const example = hero.getByRole('link',{name:'Ver exemplo'})
  const preview = hero.getByRole('figure',{name:'Ateliê Aurora'})
  await expect(heading).toBeVisible()
  await expect.poll(()=>preview.locator('img').evaluateAll(images=>images.filter(image=>(image as HTMLImageElement).naturalWidth > 0).length)).toBe(2)
  await expect(create).toHaveAttribute('href','/cadastro')
  await expect(create).toHaveAccessibleDescription('30 dias grátis a partir da primeira publicação.')
  await expect(example).toHaveAttribute('href','#exemplo')
  const previewBounds = (await preview.boundingBox())!
  if (mobile) {
    for (const element of [heading,create,example]) {
      const bounds = (await element.boundingBox())!
      expect(previewBounds.y).toBeGreaterThanOrEqual(bounds.y+bounds.height)
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390)
  } else {
    const titleBounds = (await heading.boundingBox())!
    expect(previewBounds.x).toBeGreaterThanOrEqual(titleBounds.x+titleBounds.width)
  }
  const demo = page.locator('#exemplo')
  await expect(demo.getByRole('heading',{name:'Ateliê Aurora'})).toBeVisible()
  for (const name of ['Camiseta Maré','Bolsa Sol']) {
    await expect(preview.getByText(name,{exact:true})).toBeVisible()
    await expect(demo.getByText(name,{exact:true})).toBeVisible()
  }
})

test('atualizar a mensagem de exemplo pelo toque e pelo teclado', async ({page})=>{
  if (page.viewportSize()!.width <= 760) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#exemplo')
  const example = page.locator('#exemplo')
  await expect(example.getByRole('heading',{name:'Ateliê Aurora'})).toBeVisible()
  const products = example.getByRole('listitem')
  await expect(products).toHaveCount(2)
  const first = (await products.nth(0).boundingBox())!
  const second = (await products.nth(1).boundingBox())!
  expect(second.y).toBeGreaterThan(first.y+first.height)
  const preview = example.locator('.home-preview')
  await example.getByRole('button',{name:'Adicionar Bolsa Sol'}).click()
  const message = preview.locator('[aria-live="polite"]')
  await expect(message).toContainText('138,90')
  await example.getByRole('button',{name:'Remover Bolsa Sol'}).focus()
  await page.keyboard.press('Enter')
  await expect(message).not.toContainText('Bolsa Sol')
  await example.getByRole('button',{name:'Remover Camiseta Maré'}).focus()
  await page.keyboard.press('Space')
  await expect(message).toHaveText('Adicione uma peça para montar o pedido.')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('mostrar a jornada do lojista em três etapas, do rascunho à publicação', async ({page})=>{
  const mobile = page.viewportSize()!.width <= 760
  if (mobile) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#como-funciona')
  const section = page.locator('#como-funciona')
  const steps = section.getByRole('listitem')
  await expect(steps).toHaveCount(3)
  await expect(steps.nth(0)).toContainText('confirme seu e-mail')
  await expect(steps.nth(1)).toContainText('basta uma foto')
  await expect(steps.nth(2)).toContainText('Status do WhatsApp')
  await expect(steps.nth(2).getByText('/atelie-aurora',{exact:true})).toBeVisible()
  const first = (await steps.nth(0).boundingBox())!
  const last = (await steps.nth(2).boundingBox())!
  if (mobile) expect(last.y).toBeGreaterThan(first.y+first.height)
  else expect(last.x).toBeGreaterThan(first.x+first.width)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('mostrar o preço atualizado no painel e na vitrine do mesmo endereço', async ({page})=>{
  if (page.viewportSize()!.width <= 760) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/')
  const section = page.getByRole('region',{name:'Mudou o preço? O link continua o mesmo.'})
  const panel = section.getByRole('figure',{name:'No painel'})
  const shopfront = section.getByRole('figure',{name:'Na vitrine'})
  await expect(panel).toContainText('Camiseta Maré')
  await expect(panel).toContainText(/R\$\s*69,90/)
  await expect(panel).toContainText(/R\$\s*59,90/)
  await expect(shopfront).toContainText('Camiseta Maré')
  await expect(shopfront).toContainText(/R\$\s*59,90/)
  await expect(section.getByText('/atelie-aurora',{exact:true})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('ilustrar vitrine, pedido com duas peças e sessões com clique nos recursos', async ({page})=>{
  if (page.viewportSize()!.width <= 760) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#recursos')
  const resources = page.getByRole('region',{name:'Uma vitrine com a sua marca.'})
  const catalog = resources.getByRole('region',{name:'Prévia da vitrine'})
  const introduction = (await resources.getByRole('heading',{name:'Personalize a vitrine de exemplo'}).boundingBox())!
  const preview = (await catalog.boundingBox())!
  if (page.viewportSize()!.width >= 900) expect(preview.x).toBeGreaterThan(introduction.x+introduction.width)
  else expect(preview.y).toBeGreaterThan(introduction.y+introduction.height)
  await expect(catalog.getByRole('heading',{name:'Ateliê Aurora',level:4})).toBeVisible()
  for (const name of ['Camiseta Maré','Bolsa Sol']) {
    await expect(catalog.getByRole('img',{name})).toBeVisible()
    await expect(catalog.getByText(name,{exact:true})).toBeVisible()
  }
  await expect(catalog.locator('a, button, input, summary, [tabindex]')).toHaveCount(0)
  await expect(catalog.getByText('Falar com a loja')).toHaveCount(0)
  expect(await catalog.locator('.front').evaluate(el =>
    el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  const order = resources.getByRole('article',{name:'Várias peças no mesmo pedido'})
  await expect(order).toContainText('2x — Camiseta Maré · #P1001')
  await expect(order).toContainText('1x — Bolsa Sol · #P1002')
  const metrics = resources.getByRole('article',{name:'Cliques para WhatsApp'})
  await expect(metrics.getByText('Sessões com clique no WhatsApp',{exact:true})).toBeVisible()
  await expect(metrics).toContainText('O lojista combina o pagamento e confirma a venda com o cliente.')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('personalizar a prévia pelo teclado e restaurar o exemplo', async ({page})=>{
  const mobile = page.viewportSize()!.width < 900
  if (mobile) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#recursos')
  const catalog = page.getByRole('region',{name:'Prévia da vitrine'})
  const title = catalog.getByRole('heading',{name:'Ateliê Aurora'})
  const hero = catalog.locator('.showcase')
  const intro = catalog.locator('.intro')

  await page.getByRole('radio',{name:'Maré'}).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio',{name:'Cacau'})).toBeChecked()
  await expect(hero).toHaveCSS('background-color','rgb(116, 61, 54)')
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio',{name:'Noite'})).toBeChecked()
  await expect(hero).toHaveCSS('background-color','rgb(248, 181, 152)')
  await page.getByRole('radio',{name:'Centro'}).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('radio',{name:'Esquerda'})).toBeChecked()
  await expect(intro).toHaveCSS('text-align','left')
  await page.getByRole('radio',{name:'Médio'}).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio',{name:'Grande'})).toBeChecked()
  await expect(title).toHaveCSS('font-size','42px')
  if (mobile) expect((await title.boundingBox())!.height).toBeGreaterThan(50)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)

  const reset = page.getByRole('button',{name:'Restaurar exemplo'})
  await reset.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('radio',{name:'Maré'})).toBeChecked()
  await expect(page.getByRole('radio',{name:'Centro'})).toBeChecked()
  await expect(page.getByRole('radio',{name:'Médio'})).toBeChecked()
  await expect(hero).toHaveCSS('background-color','rgb(18, 78, 87)')
  await expect(intro).toHaveCSS('text-align','center')
  await expect(title).toHaveCSS('font-size','30px')
})

test('distinguir as opções selecionadas em alto contraste', async ({page})=>{
  await page.emulateMedia({forcedColors:'active'})
  await page.goto('/#preco')

  for (const [selected, other] of [['Mensal','Anual'], ['Maré','Cacau']]) {
    const option = (name: string) => page.getByRole('radio',{name,exact:true})
    const background = (name: string) => option(name).evaluate(
      input=>getComputedStyle(input.nextElementSibling!).backgroundColor,
    )

    await expect(option(selected)).toBeChecked()
    await expect.poll(()=>background(selected)).not.toBe(await background(other))
    await option(selected).focus()
    await page.keyboard.press('ArrowRight')
    await expect(option(other)).toBeChecked()
    await expect.poll(()=>background(other)).not.toBe(await background(selected))
  }
})

test('sinalizar a atualização de preço uma vez ao mostrar a comparação', async ({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto('/')
  const scene = page.locator('.home-link-example')
  await expect(scene).not.toHaveAttribute('data-link-motion','played')

  await scene.scrollIntoViewIfNeeded()
  await expect(scene).toHaveAttribute('data-link-motion','played')
  const beats = await scene.locator('.home-link-price-mark, .home-link-address').evaluateAll(nodes=>
    nodes.map(node=>{
      const effect = getComputedStyle(node,'::before')
      return [effect.animationName, parseFloat(effect.animationDelay)]
    }),
  )
  expect(beats).toEqual([
    ['home-link-price-highlight',0],
    ['home-link-price-highlight',0.21],
    ['home-link-address-highlight',0.48],
  ])

  const activeAnimations = () => scene.evaluate(element=>element.getAnimations({subtree:true}).length)
  await expect.poll(activeAnimations).toBe(0)
  await page.evaluate(()=>scrollTo(0,0))
  await expect(scene).not.toBeInViewport()
  await scene.scrollIntoViewIfNeeded()
  await expect(scene).toBeInViewport()
  expect(await activeAnimations()).toBe(0)
})

test('manter a comparação de preços estática com movimento reduzido', async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/')
  const scene = page.locator('.home-link-example')
  await scene.scrollIntoViewIfNeeded()
  await expect(scene.getByRole('figure',{name:'Na vitrine'})).toContainText(/R\$\s*59,90/)
  await expect(scene.getByText('/atelie-aurora',{exact:true})).toBeInViewport()
  await expect(scene).not.toHaveAttribute('data-link-motion','played')
  expect(await scene.evaluate(element=>element.getAnimations({subtree:true}).length)).toBe(0)
})
