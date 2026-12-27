import './cena.css'
import './interrupcoes'
import { showPreview } from './vitrine'
import { exampleShop } from '../../../src/app/example-catalog'
import { buildWhatsAppMessage } from '../../../src/lib/whatsapp'

let dispose
showPreview().then(cleanup => { dispose = cleanup })
addEventListener('pagehide',event => {
  if (!event.persisted) dispose?.()
})

const get = id => document.getElementById(id)
const intro = get('intro'), shirt = get('camiseta'), tag = get('etiqueta')
const paper = get('papel'), slot = get('encaixe'), order = get('mensagem')
const button = paper.querySelector('button')
const params = new URLSearchParams(location.search)
const tau = [0,105,185].find(n => String(n) === params.get('tau')) ?? 105
const flow = matchMedia('(prefers-reduced-motion:reduce),(max-height:639px)')
const track = get('percurso')
if (params.get('curso') === '76') track.style.setProperty('--distancia','76svh')

let selected = false
function renderOrder() {
  const items = exampleShop.items.slice(0,selected ? 2 : 1).map(item => ({
    name:item.name, reference:item.ref, price:item.cents/100, quantity:1
  }))
  const oldSum = order.querySelector('strong')?.getBoundingClientRect().top
  const oldLine = order.querySelector('.extra')
  const [lines,total] = buildWhatsAppMessage({phoneNumber:'',items}).split('\n\n')
  const sum = document.createElement('strong')
  sum.textContent = total
  const [first,second] = lines.split('\n')
  const line = document.createElement('span')
  line.className = 'extra'
  line.textContent = second ?? ''
  order.replaceChildren(first,...(second ? [line] : []),sum)
  if (!flow.matches && oldSum !== undefined) {
    const delta = oldSum-sum.getBoundingClientRect().top
    sum.animate([{translate:'0 '+delta+'px'},{translate:'0 0'}],{duration:240,easing:'ease-out'})
    if (second) {
      line.animate([{translate:'18px 0',opacity:0},{translate:'0 0',opacity:1}],{duration:260,easing:'ease-out'})
    } else {
      oldLine.setAttribute('aria-hidden','true')
      oldLine.className = 'retirada'
      order.append(oldLine)
      const exit = oldLine.animate([{translate:'0 0',opacity:1},{translate:'-12px 0',opacity:0}],140)
      exit.onfinish = exit.oncancel = () => oldLine.remove()
    }
  }
  button.textContent = (selected ? 'Remover' : 'Adicionar') + ' Bolsa Sol'
}
renderOrder()
button.onclick = () => {
  selected = !selected
  renderOrder()
}

const clamp = n => Math.max(0,Math.min(1,n))
function ease(n) {
  const t = clamp(n)
  return t*t*(3-2*t)
}
function place(el,x,y,angle,scale) {
  el.style.transform = 'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+scale+')'
}

let geometry, progress = 0, last = 0, frame = 0
function measure() {
  if (flow.matches) {
    cancelAnimationFrame(frame)
    frame = 0
    for (const el of [intro,shirt,tag,get('bolsa'),paper,get('coral')]) el.removeAttribute('style')
    intro.inert = paper.inert = false
    return
  }
  get('fotos').style.setProperty('--inicio',intro.offsetTop+intro.offsetHeight+52+'px')
  const photo = parseFloat(getComputedStyle(shirt).width)
  const rect = get('palco').getBoundingClientRect()
  paper.style.transform = tag.style.transform = 'none'
  const dest = slot.getBoundingClientRect()
  geometry = {
    w:rect.width, h:rect.height, mobile:rect.width<=760, photo,
    top:get('fotos').getBoundingClientRect().top-rect.top,
    x:dest.left, y:dest.top-rect.top+(dest.height-tag.getBoundingClientRect().height)/2,
    range:get('exemplo').offsetTop
  }
  sync()
}
function draw(p) {
  const {w,h,mobile,photo,top,x,y} = geometry
  const fold = ease(p/.72), lift = ease((p-.06)/.75), fly = ease((p-.24)/.74)
  const left = -photo*.87 - (mobile ? 0 : w*.23-photo*.37)*fold
  const rise = ((mobile ? .105 : .25)*h-top)*fold
  place(intro,0,-h*.46*p,0,1-.09*fold)
  intro.style.opacity = 1-ease(p/.44)
  intro.inert = p>=.44
  place(get('coral'),0,h*(1-.9*ease(p)),0,1)
  place(get('bolsa'),-photo*.13-(mobile ? photo*.02 : w*.19)*fold,rise+photo*.06,11-4*fold,1-(mobile ? .35 : .22)*fold)
  place(shirt,left,rise,-8+5*fold,1-(mobile ? .32 : .12)*fold)
  place(paper,mobile ? 0 : 60*(1-lift),(1-lift)*h*.96,(1-lift)*7,.91+.09*lift)
  const originX = w*.5+left+photo*.18, originY = rise+photo*.72
  const arc = Math.sin(fly*Math.PI)
  const destX = mobile ? x : x-184*(1-ease((p-.76)/.22))
  const destY = mobile ? y+Math.min(h*.18,h*.96*(1-lift)) : y
  const extraY = mobile ? -arc*h*.04 : arc*h*.055*(1-ease((p-.56)/.22))
  place(tag,originX*(1-fly)+destX*fly+arc*(mobile ? w*.30 : 0),originY*(1-fly)+(destY-top)*fly+extraY,-8*(1-fly)+arc*12,1+.17*arc)
  paper.style.opacity = mobile ? ease((p-.42)/.25) : 1
  paper.inert = p < .45
  track.dataset.progresso = p.toFixed(5)
}
function tick(now) {
  const target = clamp(scrollY/geometry.range)
  progress += (target-progress)*(1-Math.exp(-Math.max(0,now-last)/tau))
  if (Math.abs(target-progress)<.00035) progress = target
  last = now
  draw(progress)
  frame = progress === target ? 0 : requestAnimationFrame(tick)
}
function sync() {
  if (flow.matches) return
  cancelAnimationFrame(frame)
  frame = 0
  progress = clamp(scrollY/geometry.range)
  draw(progress)
}
const entrance = []
function finishEntry() {
  for (const anim of entrance.splice(0)) anim.finish()
}
function jump() {
  finishEntry()
  if (location.hash === '#exemplo') (flow.matches ? paper : get('exemplo')).scrollIntoView()
  sync()
}
measure()
document.fonts.ready.then(() => { measure(); if (location.hash) jump() })
if (!flow.matches && !location.hash && !scrollY) {
  const enter = (el,translate,delay,duration) => entrance.push(el.animate(
    [{translate,opacity:.2},{translate:'0 0',opacity:1}],
    {delay,duration,easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}
  ))
  enter(document.querySelector('h1'),'0 40px',0,630)
  enter(shirt,'-26vw 14vh',80,950)
  enter(get('bolsa'),'28vw 14vh',200,900)
  enter(tag,'0 24px',290,780)
}
addEventListener('scroll',() => {
  if (flow.matches) return
  finishEntry()
  if (!tau) sync()
  else if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }
},{passive:true})
addEventListener('resize',measure)
addEventListener('hashchange',jump)
for (const link of document.querySelectorAll('a[href="#exemplo"]')) {
  link.addEventListener('click',() => {
    if (location.hash === '#exemplo') jump()
  })
}
addEventListener('pageshow',sync)
document.addEventListener('visibilitychange',sync)
flow.addEventListener('change',() => {
  finishEntry()
  order.getAnimations({subtree:true}).forEach(a=>a.finish())
  measure()
  if (document.activeElement?.matches('summary, #vitrine input, #papel button')) {
    document.activeElement.scrollIntoView({block:'nearest'})
  }
})
button.onfocus = () => {
  if (!flow.matches && progress < .98) {
    scrollTo(0,geometry.range)
    sync()
  }
}
