import { expect, test } from '@playwright/test'
import { PrismaClient } from '@prisma/client'
import { randomUUID } from 'node:crypto'

const prisma = new PrismaClient({ datasourceUrl: process.env.TEST_DATABASE_URL })
test.afterAll(() => prisma.$disconnect())

test('galeria e revisão compartilham uma camada e restauram o foco', async ({page,isMobile}, info) => {
  const slug = 'galeria-motion-' + randomUUID()
  const owner = await prisma.user.create({data:{
    name:'Lojista teste',email:slug+'@example.com',emailVerified:new Date(),
    store:{create:{slug,name:'Vitrine Motion',
      settings:{create:{whatsappNumber:'5511999999999'}},
      products:{create:{name:'Bolsa da vitrine',imageKey:'demo.svg',price:30,
        description:'Descrição da peça.\n'.repeat(60)}},
    }},
  },include:{store:true}})
  const storeId = owner.store!.id
  try {
    await prisma.store.update({where:{id:storeId},data:{publication:'PUBLISHED'}})
    await page.setViewportSize(isMobile ? {width:390,height:850} : {width:1440,height:900})
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.goto('/'+slug)
    const cover = page.getByRole('button',{name:/Ver detalhes de Bolsa/})
    const shell = page.locator('dialog.storefront-dialog')
    const gallery = shell.locator('.gallery')
    const review = page.getByRole('dialog',{name:'Revise seu pedido'})

    await expect(shell).toBeAttached()
    await page.evaluate(minimum=>{
      const shell = document.querySelector('dialog.storefront-dialog')!
      const observer = new MutationObserver(()=>{
        const card = shell.querySelector('.gallery')
        if (!card) return
        const transform = getComputedStyle(card).transform
        if (transform !== 'none' && new DOMMatrix(transform).m42 > minimum) {
          document.documentElement.dataset.galleryEntrance = 'visible'
          observer.disconnect()
        }
      })
      observer.observe(shell,{attributes:true,childList:true,subtree:true})
    },isMobile ? 50 : 22)

    await cover.click()
    await expect(shell.getByRole('button',{name:'Fechar detalhes'})).toBeFocused()
    await expect(page.locator('html')).toHaveAttribute('data-gallery-entrance','visible')
    await expect(gallery).toHaveCSS('transform','none')
    const scroll = isMobile ? gallery : gallery.locator('.gallery-details')
    expect(await scroll.evaluate(element=>{ element.scrollTop = 100; return element.scrollTop })).toBeGreaterThan(0)
    await page.keyboard.press('Escape')
    await expect(shell).not.toHaveAttribute('open')
    await expect(cover).toBeFocused()
    await cover.click()
    await expect.poll(()=>scroll.evaluate(element=>element.scrollTop)).toBe(0)
    await gallery.getByRole('button',{name:/Adicionar Bolsa/}).click()
    await expect(gallery).toHaveCSS('transform','none')
    await page.screenshot({path:info.outputPath('galeria-motion.png'),scale:'css'})

    const sameDialog = await shell.elementHandle()
    await gallery.getByRole('button',{name:'Ver pedido'}).click()
    await expect(page.locator('dialog[open]')).toHaveCount(1)
    expect(await sameDialog!.evaluate(element=>element.hasAttribute('open'))).toBe(true)
    await expect(review.getByRole('button',{name:'Voltar à vitrine'})).toBeFocused()
    await expect(review.locator('.review-text')).toContainText('Bolsa da vitrine')
    await expect(review.locator('.review-content')).toHaveCSS('transform','none')
    await page.screenshot({path:info.outputPath('revisao-motion.png'),scale:'css'})

    const animatedExit = await review.locator('.order-review').evaluate(element=>{
      element.querySelector<HTMLButtonElement>('[aria-label="Voltar à vitrine"]')!.click()
      return new Promise<boolean>(resolve=>{
        const sample = ()=>{
          if (!element.isConnected) return resolve(false)
          const transform = getComputedStyle(element).transform
          if (element.inert && transform !== 'none' && new DOMMatrix(transform).m42 > 8) return resolve(true)
          requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
      })
    })
    expect(animatedExit).toBe(true)
    await expect(shell).not.toHaveAttribute('open')
    await expect(cover).toBeFocused()

    await page.emulateMedia({reducedMotion:'reduce'})
    const orderTrigger = page.locator('.order-bar').getByRole('button',{name:'Ver pedido'})
    await orderTrigger.click()
    await expect(review.getByRole('button',{name:'Voltar à vitrine'})).toBeFocused()
    await expect(review.locator('.order-review')).toHaveCSS('transform','none')
    await page.keyboard.press('Escape')
    await expect(shell).not.toHaveAttribute('open')
    await expect(orderTrigger).toBeFocused()
    expect(await prisma.catalogEvent.count({where:{storeId,eventType:'WHATSAPP_REDIRECT'}})).toBe(0)
  } finally {
    await prisma.user.delete({where:{id:owner.id}})
  }
})
