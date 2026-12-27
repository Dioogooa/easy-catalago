import { chromium } from '@playwright/test'

const browser = await chromium.launch()
try {
  for (const [width,height] of [[1440,900],[390,844]]) {
    const page = await browser.newPage({viewport:{width,height}})
    const client = await page.context().newCDPSession(page)
    await client.send('Network.enable')
    if (width === 390) {
      await client.send('Emulation.setCPUThrottlingRate',{rate:4})
      await client.send('Network.emulateNetworkConditions',{
        offline:false, latency:150, downloadThroughput:200000, uploadThroughput:93750,
      })
    }

    await page.addInitScript(()=>{
      window.shiftSum = 0
      new PerformanceObserver(list=>{
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) window.shiftSum += entry.value
        }
      }).observe({type:'layout-shift',buffered:true})
      new PerformanceObserver(list=>{
        for (const entry of list.getEntries()) {
          window.lcp = [Math.round(entry.startTime),entry.element?.tagName]
        }
      }).observe({type:'largest-contentful-paint',buffered:true})
    })

    for (let index=0; index<6; index++) {
      if (index<5) await client.send('Network.clearBrowserCache')
      const response = await page.goto('http://127.0.0.1:3141/')
      await page.waitForTimeout(1350)
      const sample = await page.evaluate(()=>[
        performance.getEntriesByType('navigation')[0].responseStart,
        window.lcp,
        window.shiftSum,
        performance.getEntriesByType('resource').reduce((sum,item)=>sum+item.transferSize,0),
      ])
      console.log(width,index,response.status(),JSON.stringify(sample))
    }
    await page.close()
  }
} finally {
  await browser.close()
}
