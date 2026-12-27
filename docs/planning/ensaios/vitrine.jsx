import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { HomeAppearanceDemo } from '../../../src/app/home-appearance-demo'
import { mount as native } from './waapi'
import './vitrine.css'

const reduced = matchMedia('(prefers-reduced-motion:reduce)')

export async function showPreview() {
  const root = document.getElementById('vitrine')
  const preview = createRoot(root)
  flushSync(() => preview.render(<HomeAppearanceDemo/>))
  const marker = root.querySelector('.home-resource-storefront')
  const frame = marker.querySelector('.front')
  const photos = [...frame.querySelectorAll('li img')]
  const panel = document.getElementById('painel')
  const mount = new URLSearchParams(location.search).get('motor') === 'gsap'
    ? (await import('./gsap')).mount : native

  let engine, locked = false
  function refresh() {
    engine?.dispose()
    engine = null
    if (reduced.matches) return
    const column = innerWidth <= 900
    const pick = (desktop,tablet,phone) => innerWidth <= 600 ? phone : column ? tablet : desktop
    // A própria célula viaja. A origem é relativa ao centro de seu retângulo final.
    const [shirt,bag] = photos.map(el => el.getBoundingClientRect())
    const steps = [
      {el:panel,x:0,y:panel.offsetHeight*.35,rotation:0,scale:1,start:0,end:.54},
      {el:frame,x:0,y:pick(180,124,92),rotation:3,scale:.9,start:.08,end:.74},
      {el:photos[0],x:-pick(150,96,44),y:pick(95,70,54),rotation:-9,scale:1.22,start:.16,end:.80},
      {el:photos[1],x:pick(148,92,42),y:pick(142,98,72),rotation:12,scale:1.18,start:.29,end:.92},
      ...photos.map((photo,i)=>({
        el:photo.nextElementSibling,fade:true,start:i ? .92 : .80,end:i ? 1 : .90
      }))
    ]
    root.dataset.sizes = [shirt.width,bag.width].join(',')
    engine = mount(steps, column ? marker : root, () => locked)
  }
  function settle() {
    locked = true
    engine?.update()
  }
  root.addEventListener('focusin',settle)
  root.addEventListener('change',settle)
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && locked) {
      locked = false
      engine?.update()
    }
  })
  observer.observe(root)
  const resize = new ResizeObserver(refresh)
  resize.observe(root)
  resize.observe(frame)
  reduced.addEventListener('change',refresh)
  addEventListener('resize',refresh)
  refresh()
  root.dataset.ready = 'true'
  return () => {
    observer.disconnect()
    resize.disconnect()
    reduced.removeEventListener('change',refresh)
    removeEventListener('resize',refresh)
    root.removeEventListener('focusin',settle)
    root.removeEventListener('change',settle)
    engine?.dispose()
    preview.unmount()
  }
}
