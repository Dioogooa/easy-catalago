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

  const account = header.getByRole('link',{name:'Entrar',exact:true})
  await expect(account).toHaveAttribute('href','/login')
  await account.click()
  await expect(page).toHaveURL(/\/login$/)
})
