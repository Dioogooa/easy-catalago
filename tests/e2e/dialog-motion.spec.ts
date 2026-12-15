import { test, expect } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { randomUUID } from 'node:crypto'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
test.afterAll(() => prisma.$disconnect())

test('interromper a entrada e passar da galeria para o pedido mantendo o foco', async ({ page }) => {
  const slug = 'dialogos-' + randomUUID()
  const owner = await prisma.user.create({ data: {
    name: 'Lojista Teste', email: slug + '@example.com', passwordHash: 'unused', emailVerified: new Date(),
    store: { create: {
      slug, name: 'Loja de teste', firstPublishedAt: new Date(),
      settings: { create: { whatsappNumber: '5511999999999' } },
      products: { create: Array.from({ length: 12 }, (_, position) => ({
        name: 'Peça ' + (position + 1), imageKey: 'demo.svg', position,
        description:'Descrição longa da peça.\n'.repeat(90),
      })) },
    } },
  } })
  try {
    await prisma.store.update({ where: { slug }, data: { publication:'PUBLISHED' } })
    await page.goto('/' + slug)
    await expect(page.locator('.orders')).toBeAttached()
    const card = page.locator('.front li').last()
    const trigger = card.getByRole('button', { name: /Ver detalhes/ })
    const gallery = card.locator('dialog')
    const review = page.getByRole('dialog', { name: 'Revise seu pedido' })
    await trigger.scrollIntoViewIfNeeded()
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0)
    const initialScroll = await page.evaluate(() => scrollY)

    expect(await trigger.evaluate(button => {
      button.click()
      button.click()
      const modal = button.parentElement!.querySelector('dialog')!
      const entering = getComputedStyle(modal).opacity !== '1'
      modal.querySelector('header button')!.dispatchEvent(new MouseEvent('click', { bubbles:true }))
      return { entering, open:modal.open, returned:document.activeElement === button,
        interactive:getComputedStyle(modal).pointerEvents !== 'none' }
    })).toEqual({ entering:true, open:false, returned:true, interactive:false })
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(initialScroll)
    await trigger.press('Enter')
    await expect(gallery.getByRole('button', { name: 'Fechar detalhes' })).toBeFocused()
    await expect(gallery).toHaveCSS('opacity', '1')
    const scrollGallery = (await page.viewportSize()!.width) <= 620 ? gallery : gallery.locator('.gallery-details')
    expect(await scrollGallery.evaluate(el => {
      el.scrollTop = 120
      return el.scrollTop
    })).toBeGreaterThan(0)
    await page.keyboard.press('Escape')
    await expect(gallery).not.toHaveAttribute('open')
    await expect(trigger).toBeFocused()
    expect(await trigger.evaluate(button => {
      const { left, top, width, height } = button.getBoundingClientRect()
      return button.contains(document.elementFromPoint(left + width / 2, top + height / 2))
    })).toBe(true)
    if (!await gallery.evaluate(() => CSS.supports('overlay', 'auto'))) {
      await expect(gallery).toHaveCSS('display', 'none')
    }

    await trigger.click()
    await expect.poll(() => scrollGallery.evaluate(el => el.scrollTop)).toBe(0)
    await gallery.getByRole('button', { name: /Adicionar/ }).click()
    expect(await gallery.getByRole('button', { name: 'Ver pedido' }).evaluate((button: HTMLButtonElement) => {
      button.click()
      return [...document.querySelectorAll('dialog')].filter(dialog => getComputedStyle(dialog).display !== 'none')
        .map(dialog => dialog.getAttribute('aria-labelledby'))
    })).toEqual(['review'])
    await expect(review.getByRole('button', { name: 'Voltar à vitrine' })).toBeFocused()
    const viewport = page.viewportSize()!
    await page.setViewportSize({ width:viewport.height, height:viewport.width })
    await expect(review.getByRole('button', { name: 'Voltar à vitrine' })).toBeInViewport()
    await page.keyboard.press('Escape')
    await expect(review).toHaveCount(0)
    await expect(trigger).toBeFocused()
    await page.setViewportSize(viewport)

    await page.emulateMedia({ reducedMotion:'reduce' })
    await trigger.click()
    await expect(gallery).toHaveCSS('transition-duration', '0s')
    await page.keyboard.press('Escape')
    await expect(gallery).toHaveCSS('display', 'none')
    await expect(trigger).toBeFocused()
  } finally {
    await prisma.user.delete({ where: { id:owner.id } })
  }
})
