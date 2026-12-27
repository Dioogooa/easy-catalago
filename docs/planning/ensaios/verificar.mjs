import assert from 'node:assert/strict'
import { chromium } from '@playwright/test'

const browser = await chromium.launch()
const base = 'http://127.0.0.1:3137/'
const profiles = [[320,640],[390,844],[820,1024],[1440,900]]

async function opening(page, width) {
  for (const course of [76,92]) {
    await page.goto(base+'?tau=0&curso='+course)
    await page.evaluate(() => document.fonts.ready)
    const result = await page.evaluate(async () => {
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
      const box = e => e.getBoundingClientRect()
      const tag = document.querySelector('#etiqueta')
      const slot = document.querySelector('#encaixe')
      const range = document.querySelector('#exemplo').offsetTop
      const errors = []
      document.getAnimations().forEach(a => a.finish())
      for (const p of [...Array.from({length:51},(_,i)=>i*2),55,24,90,55,81,98,100]) {
        scrollTo(0,range*p/100)
        await frame()
        await frame()
        const a = box(tag)
        for (const el of document.querySelectorAll('header img,header a,h1,#intro p,#intro a,#intro small,#papel small,h2,#mensagem,#papel button')) {
          if (Number(getComputedStyle(el.closest('#intro,#papel,header')).opacity)<.02) continue
          const b = box(el)
          if (a.left<b.right && a.right>b.left && a.bottom>b.top && a.top<b.bottom) errors.push([el.tagName,p])
        }
        if (a.left<0 || a.right>innerWidth || a.bottom>innerHeight) errors.push(['fora',p])
      }
      const t = box(tag), s = box(slot)
      return {errors,range,origin:box(document.querySelector('#fotos')).top,
        fit:Math.hypot(t.left-s.left,(t.top+t.bottom-s.top-s.bottom)/2)}
    })
    console.log(width,course,result)
    assert.deepEqual(result.errors,[])
    assert.ok(result.fit<=1)
  }
  await page.goto(base+'?tau=185#exemplo')
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.locator('#percurso').getAttribute('data-progresso'),'1.00000')
}

async function timing(page) {
  for (const course of [76,92]) for (const tau of [0,105,185]) {
    await page.goto(base+'?tau='+tau+'&curso='+course)
    await page.evaluate(() => document.fonts.ready)
    const samples = await page.evaluate(async () => {
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
      const range = document.querySelector('#exemplo').offsetTop
      const read = () => Number(document.querySelector('#percurso').dataset.progresso)
      const times = []
      for (const target of [.24,.55,.24,.81,.98,.9,.55]) {
        const before = read()
        const pos = Math.round(target*range)/range
        const start = await frame()
        scrollTo(0,pos*range)
        let t = start
        while (Math.abs(read()-pos)>.1*Math.abs(before-pos) && t-start<1500) t = await frame()
        times.push(Math.round(t-start))
        while (Math.abs(read()-pos)>.00001 && t-start<2000) t = await frame()
      }
      return times
    })
    console.log(course,tau,JSON.stringify(samples))
    assert.ok(Math.max(...samples)<1000)
  }
}

try {
  await Promise.all(profiles.map(async ([width,height]) => {
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<1000})
    await opening(page,width)
    if (width===390) await timing(page)
    await page.close()
  }))
} finally {
  await browser.close()
}
