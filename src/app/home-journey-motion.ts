import styles from './home-opening.module.css'
import orderStyles from './example.module.css'

const clamp = (value: number) => Math.max(0, Math.min(1, value))
function smooth(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

function place(element: HTMLElement, x: number, y: number, angle: number, scale: number) {
  element.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${scale})`
}

export function connectJourney(track: HTMLElement) {
  const find = (name: string) => track.querySelector<HTMLElement>('.' + name)!
  const opening = find(styles.opening!)
  const copy = find(styles.copy!)
  const photos = find(styles.photos!)
  const coral = find(styles.coral!)
  const frameShirt = find(styles.shirt!)
  const shirt = frameShirt.querySelector<HTMLElement>('.' + styles.print)!
  const bag = find(styles.bag!).querySelector<HTMLElement>('.' + styles.print)!
  const origin = find(styles.tag!)
  const tag = find(styles.traveller!)
  const stage = find(styles.stage!)
  const paper = find(orderStyles.sheet!)
  const slot = find(orderStyles.slot!)
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 560px)')
  let progress = 0
  let selected = true
  let frame = 0
  let last = 0

  function measure() {
    const bounds = stage.getBoundingClientRect()
    const { width, height } = bounds
    const mobile = width < 768
    const tablet = width < 1024
    const range = track.getBoundingClientRect().height - height
    const start = track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top)
    const group = photos.getBoundingClientRect()
    const size = group.height
    const halfWidth = tag.offsetWidth / 2
    const halfHeight = tag.offsetHeight / 2
    const destination = slot.getBoundingClientRect()
    const paperRect = paper.getBoundingClientRect()
    const photoTop = group.top - bounds.top
    const room = paperRect.top - bounds.top
    const scale = mobile ? Math.min(.68, (room - 24) / (size * 1.18)) : tablet ? .82 : .88
    return {
      width, height, mobile, tablet, range, start, size, scale,
      // Medir sem as transformações de entrada. Durante a rolagem, basta
      // girar o vetor entre o centro da foto e o centro da etiqueta.
      centerX: group.left - bounds.left + frameShirt.offsetLeft + size / 2,
      centerY: photoTop + size / 2,
      offsetX: origin.offsetLeft + halfWidth - size / 2,
      offsetY: origin.offsetTop + halfHeight - size / 2,
      halfWidth, halfHeight,
      destX: destination.left - bounds.left,
      destY: destination.top + destination.height / 2 - bounds.top,
      photoY: (mobile ? room * .47 : height * .47) - photoTop - size / 2,
      photoX: mobile ? 0 : paperRect.left / 2 - width / 2,
      fits: range > 0 && scale >= .38 && paperRect.height + 20 <= height && photoTop < height,
    }
  }

  let geometry: ReturnType<typeof measure> | undefined

  function draw(p: number) {
    if (!geometry) return
    const { width, height, mobile, tablet, scale, photoX, photoY, size, destX, destY } = geometry
    const { centerX, centerY, offsetX, offsetY, halfWidth, halfHeight } = geometry
    const fold = smooth(p / .72)
    const lift = smooth((p - .06) / .75)
    const fly = selected ? smooth((p - .24) / .74) : 0
    const shrink = 1 - (1 - scale) * fold
    const spread = size * (mobile ? .065 : .12) * fold
    place(copy, 0, -height * .46 * p, 0, 1 - .09 * fold)
    copy.style.opacity = String(1 - smooth(p / .44))
    copy.style.pointerEvents = p >= .44 ? 'none' : ''
    coral.style.transform = `translateY(${100 - 86 * smooth(p)}%)`
    const tilt = -8 + 5 * fold
    const shift = photoX * fold + spread
    place(shirt, shift, photoY * fold, tilt, shrink)
    place(bag, photoX * fold - spread, photoY * fold, 11 - 4 * fold, shrink - (mobile ? .03 : .1) * fold)
    place(paper, (mobile ? 0 : tablet ? 32 : 60) * (1 - lift), height * .96 * (1 - lift), 7 * (1 - lift), .91 + .09 * lift)
    paper.style.opacity = String(mobile ? smooth((p - .42) / .25) : smooth(p / .12))
    paper.style.pointerEvents = p < (mobile ? .42 : .12) ? 'none' : 'auto'

    origin.style.setProperty('opacity', fly ? '0' : '', 'important')
    tag.style.visibility = fly ? 'visible' : 'hidden'
    if (!fly) return
    const angle = tilt * Math.PI / 180
    const x = centerX + shift + shrink * (offsetX * Math.cos(angle) - offsetY * Math.sin(angle))
    const y = centerY + photoY * fold + shrink * (offsetX * Math.sin(angle) + offsetY * Math.cos(angle))
    const arc = Math.sin(fly * Math.PI)
    const approach = (tablet ? 100 : 184) * (1 - smooth((p - .76) / .22))
    const targetX = destX + halfWidth - (mobile ? 0 : approach)
    const targetY = destY + (mobile ? Math.min(height * .18, height * .96 * (1 - lift)) : 0)
    const dx = mobile ? arc * width * .30 : 0
    const dy = arc * height * (mobile ? -.04 : .055 * (1 - smooth((p - .56) / .22)))
    place(tag, x * (1 - fly) + targetX * fly + dx - halfWidth,
      y * (1 - fly) + targetY * fly + dy - halfHeight,
      tilt * (1 - fly) + arc * 10, shrink * (1 - fly) + fly + .24 * arc)
  }

  function target() {
    return geometry ? clamp((scrollY - geometry.start) / geometry.range) : 0
  }

  function sync() {
    cancelAnimationFrame(frame)
    frame = 0
    progress = target()
    draw(progress)
  }

  function tick(now: number) {
    const goal = target()
    progress += (goal - progress) * (1 - Math.exp(-Math.max(0, now - last) / 105))
    if (Math.abs(goal - progress) < .00035) progress = goal
    last = now
    draw(progress)
    frame = goal === progress ? 0 : requestAnimationFrame(tick)
  }

  let nearby = true
  function scroll() {
    if (!nearby || !geometry || frame || progress === target()) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  function refresh() {
    geometry = undefined
    sync()
    for (const el of [copy, shirt, bag, origin, tag, paper, coral]) el.removeAttribute('style')
    delete track.dataset.flow
    delete track.dataset.motion
    if (!motion.matches || getComputedStyle(stage).position !== 'sticky') return
    track.dataset.motion = ''
    paper.style.transform = 'none'
    const next = measure()
    if (!next.fits) {
      track.dataset.flow = ''
      delete track.dataset.motion
      paper.style.removeProperty('transform')
      return
    }
    geometry = next
    sync()
  }

  function arrive() {
    if (!geometry || (progress === 1 && target() === 1)) return
    scrollTo({ top: geometry.start + geometry.range, behavior:'instant' })
    sync()
  }

  function focus(event: FocusEvent) {
    if (!geometry || !(event.target instanceof HTMLElement)) return
    if (paper.contains(event.target) && event.target.matches(':focus-visible') && progress < 1) arrive()
    if (copy.contains(event.target) && progress > 0) {
      scrollTo({top: geometry.start, behavior:'instant'})
      sync()
    }
  }

  function hash() {
    if (location.hash === '#exemplo') arrive()
    else sync()
  }

  refresh()
  if (location.hash === '#exemplo') arrive()
  const resize = new ResizeObserver(() => {
    if (geometry) refresh()
  })
  const visibility = new IntersectionObserver(([entry]) => {
    nearby = !!entry?.isIntersecting
    sync()
  })
  visibility.observe(track)
  resize.observe(paper)
  resize.observe(copy)
  resize.observe(opening)
  motion.addEventListener('change', refresh)
  window.addEventListener('resize', refresh)
  window.addEventListener('scroll', scroll, {passive:true})
  window.addEventListener('hashchange', hash)
  window.addEventListener('pageshow', sync)
  document.addEventListener('visibilitychange', sync)
  track.addEventListener('focusin', focus)
  paper.addEventListener('click', arrive, true)

  return {
    selectShirt(value: boolean) {
      selected = value
      draw(progress)
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      motion.removeEventListener('change', refresh)
      window.removeEventListener('resize', refresh)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('pageshow', sync)
      document.removeEventListener('visibilitychange', sync)
      track.removeEventListener('focusin', focus)
      paper.removeEventListener('click', arrive, true)
    },
  }
}
