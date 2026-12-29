import { test, expect, type Page } from '@playwright/test'

const sections = [
  ['Exemplo', 'exemplo', 'Prévia do pedido'],
  ['Como funciona', 'como-funciona', 'Para cadastrar uma peça, basta uma foto.'],
  ['Recursos', 'recursos', 'A vitrine leva o nome da sua loja.'],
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
    await expect(heading).toBeFocused()
    if (mobile) await expect(nav).toBeHidden()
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
  const opening = page.getByRole('region',{name:/Seu catálogo no link/})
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
  await expect.poll(()=>opening.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
  await expect(page.locator('#exemplo').getByRole('status')).toHaveCount(1)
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
  const hero = page.getByRole('region',{name:/Seu catálogo no link/})
  const heading = hero.getByRole('heading',{level:1,name:/Seu catálogo no link\. Seus pedidos no WhatsApp\./})
  const create = hero.getByRole('link',{name:'Criar minha loja'})
  const example = hero.getByRole('link',{name:'Ver exemplo'})
  const preview = hero.getByRole('figure',{name:'Ateliê Aurora'})
  await expect(heading).toBeVisible()
  await expect.poll(()=>preview.locator('img').evaluateAll(images=>images.filter(image=>(image as HTMLImageElement).naturalWidth > 0).length)).toBe(2)
  await expect(create).toHaveAttribute('href','/cadastro')
  await expect(create).toHaveAccessibleDescription('30 dias grátis a partir da primeira publicação.')
  await expect(example).toHaveAttribute('href','#exemplo')
  const previewBounds = (await preview.boundingBox())!
  for (const element of [heading,create,example]) {
    const bounds = (await element.boundingBox())!
    expect(previewBounds.y).toBeGreaterThanOrEqual(bounds.y+bounds.height)
  }
  await expect(create).toBeInViewport()
  await expect(preview.getByText('#P1001')).toBeInViewport({ratio:1})
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
  const demo = page.locator('#exemplo')
  await expect(demo.getByRole('heading',{name:'Ateliê Aurora'})).toBeVisible()
  for (const name of ['Camiseta Maré','Bolsa Sol']) {
    await expect(preview.getByRole('img',{name})).toBeVisible()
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
  // Medir as duas linhas no mesmo quadro durante a chegada por fragmento.
  const [first, second] = await products.evaluateAll(rows=>rows.map(row=>row.getBoundingClientRect().toJSON()))
  expect(second.top).toBeGreaterThan(first.bottom)
  const preview = example.getByRole('status')
  await example.getByRole('button',{name:'Adicionar Bolsa Sol'}).click()
  const message = preview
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
  await expect(steps.nth(0)).toContainText('Confirme seu e-mail')
  await expect(steps.nth(1)).toContainText('WhatsApp com DDI e DDD')
  await expect(steps.nth(1)).toContainText('produto ativo com foto')
  await expect(steps.nth(2)).toContainText('primeira publicação')
  const message = section.getByRole('blockquote')
  await expect(message).toHaveText('1x — Produto #P1003 · Preço a consultar Pode confirmar os valores pendentes?')
  await expect(section.getByRole('figure')).toContainText('Produto #P1003')
  await expect(steps.nth(2).getByText('/atelie-aurora',{exact:true})).toBeVisible()
  const [first, , last] = await steps.evaluateAll(rows=>rows.map(row=>row.getBoundingClientRect().toJSON()))
  expect(last.top).toBeGreaterThan(first.bottom)
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('concluir a entrada da costura em pausa e rearmar só a foto após 160 px', async ({page})=>{
  await page.goto('/')
  const section = page.locator('#como-funciona')
  const photo = section.getByRole('figure')
  await expect(page.locator('[data-motion]')).toHaveCount(1)
  const position = (ratio:number) => photo.evaluate((el, value)=>{
    window.scrollBy(0, el.getBoundingClientRect().top - innerHeight * value)
  }, ratio)
  const durations = () => section.evaluate(el=>el.getAnimations({subtree:true})
    .filter(a=>a.timeline === document.timeline).map(a=>a.effect!.getTiming().duration))
  const offset = () => photo.getByRole('img').evaluate(img=>new DOMMatrix(getComputedStyle(img).transform).m42)
  const travel = page.viewportSize()!.width < 768 ? 18 : 48

  await position(.55)
  await expect.poll(durations).toContain(820)
  await expect.poll(durations).toEqual([])
  expect(await offset()).toBeCloseTo(-travel/2, 0)
  await position(.25)
  await expect.poll(offset).toBeCloseTo(-travel, 0)
  await expect.poll(durations).toEqual([])
  await position(.85)
  await expect.poll(offset).toBeCloseTo(0, 0)
  await position(.55)
  await expect.poll(offset).toBeCloseTo(-travel/2, 0)
  expect(await durations()).toEqual([])

  // A foto sai pelo topo. A volta de 100 px preserva a cena.
  const above = (distance:number) => photo.evaluate((el, value)=>{
    window.scrollBy(0, el.getBoundingClientRect().bottom + value)
    return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  }, distance)
  await above(100)
  await position(.55)
  await expect.poll(offset).toBeCloseTo(-travel/2, 0)
  expect(await durations()).not.toContain(480)
  await above(180)
  await position(.55)
  await expect.poll(durations).toContain(480)
  expect(await durations()).not.toContain(620)
  expect(await durations()).not.toContain(520)
  await section.getByRole('heading',{level:2}).focus()
  await expect.poll(durations).toEqual([])
})

test('interromper a cena de publicação com movimento reduzido', async ({page})=>{
  await page.goto('/')
  const section = page.locator('#como-funciona')
  await expect(page.locator('[data-motion]')).toHaveCount(1)
  await section.evaluate(el=>el.scrollIntoView())
  await expect.poll(()=>section.evaluate(el=>el.getAnimations({subtree:true}).length)).toBeGreaterThan(0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(()=>section.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
  await expect(section.getByRole('img')).toHaveCSS('transform','none')
  await expect(section.getByRole('blockquote')).toContainText('Preço a consultar')
  await page.reload()
  await page.goto('/#como-funciona')
  await expect(section.getByRole('heading',{level:2})).toBeInViewport()
  expect(await section.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
})

test('mostrar o preço atualizado no painel e na vitrine do mesmo endereço', async ({page})=>{
  if (page.viewportSize()!.width <= 760) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/')
  const section = page.getByRole('region',{name:'Mudou o preço? O link continua o mesmo.'})
  const edit = section.getByRole('figure')
  await expect(edit).toContainText('Camiseta Maré')
  await expect(edit).toContainText('#P1001')
  await expect(edit.locator('s')).toHaveText(/R\$\s*69,90/)
  await expect(edit.locator('dd strong')).toHaveText(/R\$\s*59,90/)
  await expect(page.locator('.home-resource-storefront .value').first()).toHaveText(/R\$\s*59,90/)
  await expect(edit.getByText('/atelie-aurora',{exact:true})).toBeVisible()
  await expect(page.locator('#recursos a')).toHaveCount(0)
  await expect(section).toContainText('Vários cliques na mesma sessão contam uma vez no período.')
  await expect(section).toContainText('Você combina o pagamento e confirma a venda com o cliente.')
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

test('mostrar as duas peças na prévia estática da vitrine', async ({page})=>{
  if (page.viewportSize()!.width <= 760) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#recursos')
  const resources = page.getByRole('region',{name:'A vitrine leva o nome da sua loja.'})
  const catalog = resources.getByRole('region',{name:'Prévia da vitrine'})
  const introduction = (await resources.getByRole('heading',{name:'Personalize a vitrine de exemplo'}).boundingBox())!
  const preview = (await catalog.boundingBox())!
  await expect(catalog.getByText('/atelie-aurora',{exact:true})).toBeVisible()
  if (page.viewportSize()!.width >= 1024) expect(preview.x).toBeGreaterThan(introduction.x+introduction.width)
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
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(page.viewportSize()!.width)
})

async function positionStorefront(page: Page, progress: number) {
  await page.locator('.home-resource-brand').evaluate((root, fraction)=>{
    const anchor = root.querySelector(innerWidth < 1024 ? '.home-resource-storefront' : '.home-grid')!
    const header = document.querySelector('.home-header')!.getBoundingClientRect().height
    const target = header + (innerHeight - header) * (.9 - .72 * fraction)
    scrollBy(0, anchor.getBoundingClientRect().top - target)
  }, progress)
}

function storefrontGeometry(page: Page) {
  return page.locator('.home-resource-storefront').evaluate(preview=>{
    const frame = preview.querySelector('.front')!
    const title = frame.querySelector('h4')!
    const [shirt, bag] = [...frame.querySelectorAll('li img')].map(photo=>{
      const image = photo.getBoundingClientRect()
      const cell = photo.parentElement!.getBoundingClientRect()
      return Math.max(Math.abs(image.x-cell.x), Math.abs(image.y-cell.y),
        Math.abs(image.width-cell.width), Math.abs(image.height-cell.width))
    })
    return {
      frame: new DOMMatrix(getComputedStyle(frame).transform).m42,
      title: title.getBoundingClientRect().top - frame.getBoundingClientRect().top,
      shirt: shirt!,
      bag: bag!,
    }
  })
}

test('encaixar cada foto na célula real e desmontar ao inverter a rolagem', async ({page})=>{
  await page.goto('/')
  const preview = page.getByRole('region',{name:'Prévia da vitrine'})
  await expect(preview.getByRole('img')).toHaveCount(2)
  const geometry = () => storefrontGeometry(page)
  await positionStorefront(page,.16)
  await expect.poll(async ()=>(await geometry()).shirt).toBeGreaterThan(30)
  await positionStorefront(page,.29)
  await expect.poll(async ()=>(await geometry()).bag).toBeGreaterThan(40)
  await positionStorefront(page,.74)
  await expect.poll(async ()=>(await geometry()).frame).toBeLessThan(.1)
  const {title} = await geometry()
  await positionStorefront(page,.80)
  await expect.poll(async ()=>(await geometry()).shirt).toBeLessThanOrEqual(1)
  expect((await geometry()).bag).toBeGreaterThan(2)
  await positionStorefront(page,.92)
  await expect.poll(async ()=>(await geometry()).bag).toBeLessThanOrEqual(1)
  expect((await geometry()).title).toBeCloseTo(title,0)
  await positionStorefront(page,1.1)
  await expect(preview.getByText('Bolsa Sol',{exact:true})).toBeInViewport()
  await positionStorefront(page,.55)
  await expect.poll(async ()=>(await geometry()).shirt).toBeGreaterThan(8)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(async ()=>(await geometry()).bag).toBeLessThanOrEqual(1)
  expect(await preview.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
})

test('concluir a montagem no foco e manter o tema ao voltar à vitrine', async ({page})=>{
  await page.goto('/')
  const option = page.getByRole('radio',{name:'Cacau'})
  await positionStorefront(page,.5)
  await expect.poll(async ()=>(await storefrontGeometry(page)).bag).toBeGreaterThan(10)
  await option.evaluate(input=>input.focus({preventScroll:true}))
  expect((await storefrontGeometry(page)).bag).toBeLessThanOrEqual(1)
  await page.keyboard.press('Space')
  await expect(option).toBeChecked()
  await positionStorefront(page,.35)
  await expect(option).toBeFocused()
  expect((await storefrontGeometry(page)).shirt).toBeLessThanOrEqual(1)
  await page.evaluate(()=>scrollTo(0,0))
  await expect(page.locator('.home-resource-brand')).not.toBeInViewport()
  await positionStorefront(page,.4)
  await expect.poll(async ()=>(await storefrontGeometry(page)).shirt).toBeGreaterThan(10)
  await expect(option).toBeChecked()
  await expect(page.locator('.home-demo-stage > .front .showcase')).toHaveCSS('background-color','rgb(116, 61, 54)')
  await page.goto('/#recursos')
  await expect.poll(async ()=>(await storefrontGeometry(page)).bag).toBeLessThanOrEqual(1)
})

test('personalizar a prévia pelo teclado e restaurar o exemplo', async ({page})=>{
  const mobile = page.viewportSize()!.width < 900
  if (mobile) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/#recursos')
  const catalog = page.getByRole('region',{name:'Prévia da vitrine'})
  const title = catalog.getByRole('heading',{name:'Ateliê Aurora'})
  const hero = catalog.locator('.home-demo-stage > .front .showcase')
  const intro = hero.locator('.intro')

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

test('interromper a máscara, restaurar a aparência e preservar a bolsa', async ({page})=>{
  await page.goto('/#exemplo')
  const order = page.locator('#exemplo')
  await order.getByRole('button',{name:'Adicionar Bolsa Sol'}).click()
  const preview = page.getByRole('region',{name:'Prévia da vitrine'})
  const radio = (name:string) => page.getByRole('radio',{name,exact:true})
  await radio('Maré').focus()
  // Pausar na primeira troca para garantir a interrupção mesmo em máquinas lentas.
  const frame = preview.locator('.home-demo-stage > .front')
  const mask = await frame.evaluate(element=>{
    document.querySelectorAll<HTMLInputElement>('.home-demo-controls input')[1]!.click()
    const reveal = element.getAnimations().find(animation=>animation.effect?.getTiming().duration === 280)
    if (!reveal) return false
    reveal.pause()
    reveal.currentTime = 140
    return getComputedStyle(element).clipPath.startsWith('circle(')
  })
  expect(mask).toBe(true)
  await expect(preview.getByRole('img')).toHaveCount(2)
  await radio('Cacau').focus()
  await page.keyboard.press('ArrowRight')
  await expect(radio('Noite')).toBeChecked()
  await expect(preview.getByRole('status')).toHaveText('Paleta Noite')
  const layers = await preview.evaluate(element=>{
    const options = document.querySelectorAll<HTMLInputElement>('.home-demo-controls input')
    for (let i=0; i<9; i++) options[i%3]!.click()
    return element.querySelectorAll('.home-demo-backdrop > *').length
  })
  expect(layers).toBeLessThanOrEqual(2)
  await expect(radio('Noite')).toBeChecked()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(preview.locator('.home-demo-backdrop > *')).toHaveCount(0)
  await radio('Médio').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(preview.getByRole('heading')).toHaveCSS('font-size','24px')
  await page.getByRole('button',{name:'Restaurar exemplo'}).click()
  await expect(radio('Maré')).toBeChecked()
  await expect(preview.getByRole('heading')).toHaveCSS('font-size','30px')
  expect(await preview.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
  await expect(order.getByRole('status')).toContainText('1x — Bolsa Sol')
  await expect(order.getByRole('status')).toContainText('138,90')
})

test('trocar uma paleta por deslize e liberar o gesto ao cancelar ou rolar', async ({page})=>{
  await page.setViewportSize({width:390,height:844})
  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2})
  await page.goto('/#recursos')
  const preview = page.getByRole('region',{name:'Prévia da vitrine'})
  await preview.locator('.home-demo-stage').evaluate(el=>el.scrollIntoView({block:'center'}))
  const photo = preview.getByRole('img',{name:'Camiseta Maré'})
  await expect(photo).toBeInViewport()
  const {x,y} = (await photo.boundingBox())!
  const point = (dx:number,dy=0,id=1) => ({x:x+120+dx,y:y+70+dy,id})
  const touch = (type:'touchStart'|'touchMove'|'touchEnd'|'touchCancel', ...touchPoints:ReturnType<typeof point>[]) =>
    session.send('Input.dispatchTouchEvent',{type,touchPoints})
  const sample = preview.locator('.home-demo-sample')
  const begin = async () => {
    await touch('touchStart',point(0))
    await touch('touchMove',point(-40))
    await touch('touchMove',point(-100))
    await expect(sample).toHaveCSS('transform','matrix(1, 0, 0, 1, -70, 0)')
  }
  const theme = preview.getByRole('status')
  await begin()
  await touch('touchCancel')
  await expect(sample).toHaveCSS('opacity','0')
  await expect(theme).toHaveText('Paleta Maré')

  await begin()
  await touch('touchStart',point(-100),point(40,0,2))
  await touch('touchEnd')
  await expect(sample).toHaveCSS('opacity','0')
  await expect(theme).toHaveText('Paleta Maré')

  await begin()
  await touch('touchEnd')
  await expect(theme).toHaveText('Paleta Cacau')
  await expect(page.getByRole('radio',{name:'Cacau'})).toBeChecked()
  await expect(preview.locator('.home-demo-backdrop > *')).toHaveCount(0)
  await touch('touchStart',point(0))
  await touch('touchMove',point(30))
  await expect(sample).toHaveCSS('opacity','1')
  await page.waitForTimeout(100) // soltar sem velocidade após um deslocamento curto
  await touch('touchEnd')
  await expect(sample).toHaveCSS('opacity','0')
  await expect(theme).toHaveText('Paleta Cacau')

  const top = await page.evaluate(()=>scrollY)
  await touch('touchStart',point(0))
  await touch('touchMove',point(-5,-60))
  await touch('touchMove',point(-10,-140))
  await touch('touchEnd')
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(top)
  await expect(theme).toHaveText('Paleta Cacau')
})

test('manter os preços da vitrine legíveis com texto ampliado', async ({page})=>{
  await page.setViewportSize({width:320,height:568})
  await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'})
  await page.goto('/#recursos')
  await page.addStyleTag({content:'html { font-size: 200% }'})
  const preview = page.getByRole('region',{name:'Prévia da vitrine'})
  const prices = preview.locator('.value')
  await expect(prices).toHaveCount(2)
  for (const price of await prices.all()) {
    expect(await price.evaluate(element=>{
      const range = document.createRange()
      range.selectNodeContents(element)
      return range.getClientRects().length
    })).toBe(1)
  }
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

test('fechar o menu na rotação, fora dele e ao voltar no histórico', async ({page})=>{
  await page.setViewportSize({width:390,height:844})
  await page.goto('/#exemplo')
  const menu = page.getByRole('button',{name:'Menu da página inicial'})
  const header = page.getByRole('banner')
  await menu.click()
  await page.setViewportSize({width:1100,height:700})
  await expect(header.getByRole('link',{name:'Exemplo'})).toBeVisible()
  await page.setViewportSize({width:390,height:844})
  await expect(menu).toHaveAttribute('aria-expanded','false')
  await menu.click()
  await page.mouse.click(4,400)
  await expect(menu).toHaveAttribute('aria-expanded','false')
  await menu.click()
  await header.getByRole('link',{name:'Recursos'}).click()
  await expect(page).toHaveURL(/#recursos$/)
  await menu.click()
  await page.goBack()
  await expect(page).toHaveURL(/#exemplo$/)
  await expect(menu).toHaveAttribute('aria-expanded','false')
  await page.goForward()
  await expect(page).toHaveURL(/#recursos$/)
})

test('manter acesso e índice sem fotos e fontes locais', async ({page})=>{
  await page.route('**/*',route=>['image','font'].includes(route.request().resourceType()) ? route.abort() : route.continue())
  await page.goto('/')
  const header = page.getByRole('banner')
  for (const width of [320,390,820,1024,1440]) {
    await page.setViewportSize({width,height:800})
    await expect(header.getByRole('link',{name:'Entrar'})).toBeInViewport()
    if (width<1024) await header.getByRole('button').click()
    await expect(header.getByRole('link',{name:'Dúvidas'})).toBeInViewport()
    if (width<1024) await page.keyboard.press('Escape')
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width)
  }
})

test('interromper a entrada e não repeti-la ao voltar', async ({page})=>{
  // Estende o primeiro quadro até a hidratação para testar a interrupção também em CI.
  await page.addInitScript(()=>{
    document.addEventListener('animationstart',event=>{
      if (!(event.target instanceof Element) || event.target.id !== 'home-title') return
      event.target.closest('section')!.getAnimations({subtree:true}).forEach(animation=>{
        if (animation instanceof CSSAnimation) animation.playbackRate = .01
      })
    })
  })
  await page.goto('/')
  const hero = page.getByRole('region',{name:/Seu catálogo no link/})
  const active = () => hero.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a instanceof CSSAnimation).length)
  await expect.poll(active).toBe(4)
  await expect(hero.getByRole('link',{name:'Criar minha loja'})).toBeInViewport()
  await page.evaluate(()=>scrollTo(0,70))
  await expect.poll(active,{timeout:2000}).toBe(0)
  await page.evaluate(()=>scrollTo(0,0))
  await hero.getByRole('link',{name:'Ver exemplo'}).click()
  await expect(page.getByRole('heading',{name:'Prévia do pedido'})).toBeFocused()
  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  expect(await active()).toBe(0)
})

test('respeitar movimento reduzido durante e depois da abertura', async ({page})=>{
  await page.goto('/')
  const hero = page.getByRole('region',{name:/Seu catálogo no link/})
  const count = () => hero.evaluate(el=>el.getAnimations({subtree:true}).length)
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect.poll(count).toBe(0)
  await expect(hero.getByText('#P1001')).toBeVisible()
  await page.emulateMedia({reducedMotion:'no-preference'})
  await expect.poll(count).toBe(0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.reload()
  expect(await count()).toBe(0)
})

test('ler e navegar na abertura sem JavaScript', async ({browser})=>{
  const page = await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}})
  try {
    await page.goto('/')
    const hero = page.getByRole('region',{name:/Seu catálogo no link/})
    await expect(hero.getByText('#P1001')).toBeInViewport({ratio:1})
    await expect(hero.getByRole('link',{name:'Criar minha loja'})).toBeInViewport()
    await hero.getByRole('link',{name:'Ver exemplo'}).click()
    await expect(page.locator('#exemplo')).toBeInViewport()
    await page.goto('/#como-funciona')
    await expect(page.locator('#como-funciona').getByRole('heading',{level:2})).toBeInViewport()
    await expect(page.getByRole('blockquote')).toContainText('Preço a consultar')
  } finally {
    await page.close()
  }
})

test('limitar o exemplo a 99 e restaurar sem enviar nem persistir o pedido', async ({page})=>{
  await page.goto('/#exemplo')
  const order = page.locator('#exemplo')
  const message = order.getByRole('status')
  await expect(order.getByRole('heading',{level:2})).toBeInViewport()
  await expect(message).toContainText('59,90')
  const storage = () => page.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage)])
  const before = await storage()
  const requests: string[] = []
  page.on('request', request=>{
    const url = new URL(request.url())
    if (request.method() !== 'GET' || url.origin !== new URL(page.url()).origin || url.pathname.startsWith('/api/')) {
      requests.push(url.pathname)
    }
  })
  const remove = order.getByRole('button',{name:'Remover Camiseta Maré'})
  const add = order.getByRole('button',{name:'Adicionar Bolsa Sol'})
  await remove.click()
  await expect(remove).toBeDisabled()
  await add.click()
  await expect(message).toContainText('Total estimado: R$ 79,00')
  await expect(message).not.toContainText('P1001')
  await add.evaluate(button=>{
    for (let i=0; i<105; i++) (button as HTMLButtonElement).click()
  })
  await expect(add).toBeDisabled()
  await expect(message).toContainText('99x')
  await expect(message).toContainText('7.821,00')
  await order.getByRole('button',{name:'Restaurar pedido'}).click()
  await expect(message).toContainText('1x')
  await expect(message).toContainText('59,90')
  await expect(message).not.toContainText('P1002')
  expect(await storage()).toEqual(before)
  expect(requests).toEqual([])
  await expect(page).toHaveURL(/\/#exemplo$/)
})

test('inverter a travessia e deixar a etiqueta na foto ao remover a camiseta', async ({page})=>{
  await page.goto('/')
  const order = page.locator('#exemplo')
  const paper = order.getByRole('heading',{level:2})
  const tag = order.getByText('#P1001',{exact:true})
  const source = page.getByRole('figure',{name:'Ateliê Aurora'}).getByText('#P1001')
  await expect(page.locator('[data-motion]')).toHaveCount(1)
  const scroll = (fraction:number) => order.evaluate((section,p)=>{
    const distance = section.offsetHeight - section.firstElementChild!.clientHeight
    window.scrollTo(0,distance*p)
  },fraction)
  await scroll(.55)
  await expect(tag).toBeVisible()
  await expect(source).toHaveCSS('opacity','0')
  await scroll(.1)
  await expect(tag).toBeHidden()
  await scroll(.9)
  await expect(paper).toBeInViewport()
  await scroll(0)
  await expect(source).toHaveCSS('opacity','1')
  await page.getByRole('link',{name:'Ver exemplo'}).click()
  await expect(paper).toBeFocused()
  await expect(tag).toBeInViewport({ratio:1})
  const box = (await tag.boundingBox())!
  const title = (await paper.boundingBox())!
  expect(Math.abs(title.x-box.x)).toBeLessThanOrEqual(1)
  expect(box.y+box.height).toBeLessThan(title.y)
  await order.getByRole('button',{name:'Remover Camiseta Maré'}).click()
  await expect(tag).toBeHidden()
  await scroll(0)
  await expect(source).toHaveCSS('opacity','1')
  await expect(order.getByRole('status')).toContainText('Adicione uma peça')
  await page.getByRole('link',{name:'Ver exemplo'}).focus()
  await page.keyboard.press('Tab')
  await expect(order.getByRole('button',{name:'Adicionar Camiseta Maré'})).toBeFocused()
  await expect(paper).toBeInViewport()
  await expect(tag).toBeHidden()
})

test('desativar a travessia durante a rolagem e continuar editando', async ({page})=>{
  await page.goto('/')
  const order = page.locator('#exemplo')
  const tag = order.getByText('#P1001',{exact:true})
  await page.evaluate(()=>scrollTo(0,innerHeight*.55))
  await expect(tag).toBeVisible()
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(tag).toBeHidden()
  await expect(order.locator('> div')).toHaveCSS('position','static')
  await order.getByRole('button',{name:'Adicionar Bolsa Sol'}).click()
  await expect(order.getByRole('status')).toContainText('138,90')
  expect(await order.evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
})
