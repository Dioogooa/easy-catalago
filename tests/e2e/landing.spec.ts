import { test, expect } from '@playwright/test'

const sections = [
  ['Exemplo', 'exemplo', 'Da vitrine à mensagem'],
  ['Como funciona', 'como-funciona', 'Como funciona'],
  ['Recursos', 'recursos', 'Recursos'],
  ['Preço', 'preco', 'Preço'],
  ['Dúvidas', 'duvidas', 'Perguntas frequentes'],
] as const

test('navegar pelas âncoras com o cabeçalho fixo', async ({page})=>{
  const mobile = page.viewportSize()!.width<=980
  if (mobile) await page.setViewportSize({...page.viewportSize()!,width:320})
  await page.goto('/')
  const header = page.getByRole('banner')
  const nav = header.getByRole('navigation',{name:'Seções da página inicial'})
  const menu = header.getByRole('button',{name:'Menu da página inicial'})
  const logo = header.getByRole('img',{name:'Easy Catálogo'})
  await expect(logo).toHaveCSS('width', mobile ? '104px' : '156px')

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
  expect((await surface()).duration).toBe('0.22s')
  await expect.poll(async()=>(await surface()).opacity).toBe('0')

  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(()=>scrollTo(0,350))
  await expect(header).toHaveAttribute('data-scrolled','true')
  expect(await surface()).toMatchObject({opacity:'1',duration:'0s'})
  await page.evaluate(()=>scrollTo(0,0))
  await expect(header).toHaveAttribute('data-scrolled','false')
  expect(await surface()).toMatchObject({opacity:'0',duration:'0s'})
  expect((await header.boundingBox())!.height).toBe(height)
})
