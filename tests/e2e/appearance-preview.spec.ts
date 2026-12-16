import { expect, test } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'
import { randomUUID } from 'node:crypto'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
test.afterAll(() => prisma.$disconnect())

test('anima a prévia e devolve o foco ao fechar ou redimensionar', async ({ page, isMobile }, info) => {
  const viewport = isMobile ? { width: 390, height: 850 } : { width: 1440, height: 900 }
  const slug = 'modal-previa-' + randomUUID()
  const password = 'Exemplo@123'
  const owner = await prisma.user.create({ data: {
    name: 'Lojista teste', email: slug + '@example.com', passwordHash: await hash(password, 10),
    store: { create: { slug, name: 'Loja de teste', settings: { create: {} } } },
  } })

  try {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/login')
    await page.getByLabel('E-mail').fill(owner.email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/admin$/)
    await page.goto('/admin/aparencia')

    const desktop = page.getByRole('button', { name: 'Expandir prévia' })
    const mobile = page.getByRole('button', { name: 'Ver prévia', exact: true })
    const trigger = isMobile ? mobile : desktop
    const dialog = page.locator('.appearance-preview-dialog')
    const card = dialog.locator('.appearance-preview-card')
    const close = dialog.getByRole('button', { name: 'Voltar à edição' })

    await page.evaluate(minimum => {
      const dialog = document.querySelector('dialog.appearance-preview-dialog')!
      const observer = new MutationObserver(() => {
        const card = dialog.querySelector('.appearance-preview-card')
        if (!card) return
        const transform = getComputedStyle(card).transform
        if (transform !== 'none' && new DOMMatrix(transform).m42 >= minimum) {
          document.documentElement.dataset.previewEntrance = 'visible'
          observer.disconnect()
        }
      })
      observer.observe(dialog, { attributes: true, childList: true, subtree: true })
    }, isMobile ? 50 : 22)

    await trigger.click()
    await expect(page.getByRole('dialog', { name: 'Prévia da vitrine' })).toBeVisible()
    await expect(close).toBeFocused()
    await expect(page.locator('html')).toHaveAttribute('data-preview-entrance', 'visible')
    await expect(card).toHaveCSS('transform', 'none')
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Celular' })).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(close).toBeFocused()
    await dialog.getByRole('button', { name: 'Desktop' }).click()
    await expect(dialog.getByRole('region', { name: 'Vitrine na prévia' })).toHaveCSS('width', '1280px')
    await page.screenshot({ path: info.outputPath('previa-aberta.png') })

    const visibleExit = await card.evaluate(element => {
      element.querySelector('.preview-toolbar button')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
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
    await expect(dialog).not.toHaveAttribute('open')
    await expect(trigger).toBeFocused()

    await trigger.click()
    await expect(close).toBeFocused()
    await page.setViewportSize({ width: isMobile ? 900 : 390, height: viewport.height })
    await page.keyboard.press('Escape')
    await expect(dialog).not.toHaveAttribute('open')
    const visibleTrigger = isMobile ? desktop : mobile
    await expect(visibleTrigger).toBeFocused()

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await visibleTrigger.press('Enter')
    await expect(close).toBeFocused()
    await expect(card).toHaveCSS('transform', 'none')
    await expect(card).toHaveCSS('opacity', '1')
    await page.keyboard.press('Escape')
    await expect(dialog).not.toHaveAttribute('open')
    await expect(card).toHaveCount(0)
    await expect(visibleTrigger).toBeFocused()
  } finally {
    await prisma.user.delete({ where: { id: owner.id } })
  }
})
