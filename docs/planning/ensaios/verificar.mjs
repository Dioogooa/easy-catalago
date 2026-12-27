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
      document.querySelector('#palco').getAnimations({subtree:true}).forEach(a => a.finish())
      for (const p of [...Array.from({length:51},(_,i)=>i*2),55,24,90,55,81,98,100]) {
        scrollTo(0,range*p/100)
        await frame()
        await frame()
        const a = box(tag)
        for (const el of document.querySelectorAll('header img,header a,h1,#intro p,#intro a,#intro small,#papel small,#papel h2,#mensagem,#papel button')) {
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

async function storefront(page,width,height) {
  const runs = []
  for (const engine of ['waapi','gsap']) {
    await page.goto(base+'?motor='+engine)
    await page.waitForSelector('#vitrine[data-ready]')
    await page.evaluate(()=>document.fonts.ready)
    const samples = []
    for (const w of [width,width+36,width]) {
      await page.setViewportSize({width:w,height})
      await page.waitForTimeout(180)
      samples.push(await page.evaluate(async () => {
        const anchor = document.querySelector(innerWidth<=900 ? '.home-resource-storefront' : '#vitrine')
        const photos = Array.from(document.querySelectorAll('.front li img'))
        const frame = () => new Promise(r=>requestAnimationFrame(r))
        const results = []
        for (const p of [0,.55,.24,1,.55,1]) {
          const top = anchor.getBoundingClientRect().top + scrollY
          scrollTo(0,top-(.90-p*.72)*innerHeight)
          await frame()
          await frame()
          await frame()
          results.push(photos.map(img=>{
            const {x,y,width,height} = img.getBoundingClientRect()
            const cell = img.closest('li').getBoundingClientRect()
            return [x,y,width,height,Math.max(Math.abs(x-cell.x),Math.abs(y-cell.y),Math.abs(width-cell.width))]
          }))
        }
        return results
      }))
    }
    const error = Math.max(...samples.flatMap(run=>run[5].map(a=>a[4])))
    console.log(width,engine,'erro final',error)
    assert.ok(error<=1)
    for (const run of samples) {
      assert.equal(run[0].length,2)
      for (const pose of run) for (const photo of pose) assert.ok(Math.abs(photo[2]-photo[3])<=1)
      for (const delta of run[0]) assert.ok(delta[4]>10)
    }
    runs.push(samples)
    await page.locator('#recursos').evaluate(el=>el.scrollIntoView())
    const radio = page.getByRole('radio',{name:'Cacau'})
    if (width<1000) await radio.locator('..').tap()
    else await radio.press('Space')
    assert.ok(await radio.isChecked())
    assert.ok(await radio.evaluate(el=>document.activeElement===el))
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForTimeout(100)
    assert.equal(await page.locator('#recursos').evaluate(el=>el.getAnimations({subtree:true}).length),0)
    await page.emulateMedia({reducedMotion:'no-preference'})
  }
  const [a,b] = runs.map(run=>run.flat(3))
  const diff = Math.max(...a.map((v,i)=>Math.abs(v-b[i])))
  console.log(width,'diferença entre motores',diff)
  assert.ok(diff<=1)
}

async function interruptions(page,width,height) {
  await page.goto(base+'#exemplo')
  await page.waitForSelector('#vitrine[data-ready]')
  const order = page.locator('#mensagem')
  const button = page.locator('#papel button')
  const before = await button.boundingBox()
  await button.evaluate(async button=>{
    for (let i=0;i<3;i++) {
      button.click()
      await new Promise(r=>setTimeout(r,45))
    }
  })
  assert.equal((await button.boundingBox()).y,before.y)
  assert.match(await order.innerText(),/138,90/)
  await page.evaluate(()=>scrollTo(0,0))
  await page.waitForTimeout(260)
  await page.getByText('Ver exemplo',{exact:false}).click()
  await page.waitForTimeout(80)
  assert.match(await order.innerText(),/138,90/)
  const radio = name=>page.getByRole('radio',{name})
  await page.locator('#recursos').evaluate(e=>e.scrollIntoView())
  for (const name of ['Cacau','Maré','Noite']) {
    const label = radio(name).locator('..')
    if (width<1000) await label.tap()
    else await label.click()
  }
  assert.ok(await radio('Noite').isChecked())
  for (const key of ['ArrowLeft','ArrowRight','ArrowLeft']) await page.keyboard.press(key)
  assert.ok(await radio('Cacau').isChecked())
  await radio('Grande').press('Space')
  await page.setViewportSize({width:width+48,height})
  await page.waitForTimeout(200)
  assert.equal(await page.locator('.front h4').evaluate(el=>getComputedStyle(el).fontSize),'42px')
  await page.getByText('Restaurar exemplo').click()
  assert.ok(await radio('Maré').isChecked())
  assert.ok(await radio('Centro').isChecked())
  assert.ok(await radio('Médio').isChecked())
  assert.match(await order.textContent(),/138,90/)
  await page.setViewportSize({width,height})
  const summary = page.locator('summary').first()
  await summary.focus()
  const error = await summary.evaluate(async el => {
    el.click()
    const box = el.nextElementSibling
    const anim = box.getAnimations()[0]
    anim.pause()
    await anim.ready
    let lo = 0, hi = anim.effect.getTiming().duration
    for (let i=0;i<12;i++) {
      anim.currentTime = (lo+hi)/2
      if (box.getBoundingClientRect().height<box.scrollHeight/2) lo = anim.currentTime
      else hi = anim.currentTime
    }
    return Math.abs(box.offsetHeight-box.scrollHeight/2)
  })
  assert.ok(error<=1)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>document.querySelector('details div').getAnimations().length===0)
  assert.ok(await summary.evaluate(el=>el.nextElementSibling.offsetHeight===el.nextElementSibling.scrollHeight))
  await summary.press('Enter')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(150)
  await summary.evaluate(async el=>{
    for(let i=0;i<3;i++){
      el.click()
      await new Promise(r=>setTimeout(r,42))
    }
  })
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForTimeout(160)
  assert.equal(await summary.getAttribute('aria-expanded'),'true')
  assert.ok(await page.locator('details p').first().isVisible())
  assert.ok(await summary.evaluate(e=>document.activeElement===e))
  await summary.press('Enter')
  assert.ok(await page.locator('details p').first().isHidden())
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(160)
  await page.evaluate(()=>scrollTo(0,0))
  if (width<1000) {
    const cdp = await page.context().newCDPSession(page)
    for (let i=0;i<=10;i++) {
      await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',
        touchPoints:[{x:120,y:Math.round(height*(.72-i*.036))}]})
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await page.waitForTimeout(200)
    assert.ok(await page.evaluate(()=>scrollY>100))
    await cdp.detach()
  }
  console.log(width,'interrupções OK')
}

try {
  await Promise.all(profiles.map(async ([width,height]) => {
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<1000})
    await interruptions(page,width,height)
    if (process.argv.includes('--gestos')) return
    await storefront(page,width,height)
    if (process.argv.includes('--vitrine')) return
    await opening(page,width)
    if (width===390) await timing(page)
    await page.close()
  }))
} finally {
  await browser.close()
}
