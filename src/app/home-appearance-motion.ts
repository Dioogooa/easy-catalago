import { useLayoutEffect, useRef } from 'react'

type Point = { x: number; y: number }

const response = 'cubic-bezier(.23,1,.32,1)'

function measure(frame: HTMLElement) {
  return Array.from(frame.querySelectorAll<HTMLElement>('.hero-mark, h4, .intro p, li'), element => {
    const rect = element.getBoundingClientRect()
    const lines = element.matches('h4, p')
      ? Math.round(rect.height / parseFloat(getComputedStyle(element).lineHeight))
      : 0
    return { element, rect, lines }
  })
}

function motion(stage: HTMLElement) {
  const frame = stage.querySelector<HTMLElement>('.front')!
  const backdrop = stage.querySelector<HTMLElement>('.home-demo-backdrop')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let layout: Animation[] = []
  let reveal: Animation | undefined
  let before: ReturnType<typeof measure> | undefined
  let origin: (Point & { bounds?: DOMRect }) | undefined

  function clearReveal() {
    reveal?.cancel()
    reveal = undefined
    backdrop.replaceChildren()
  }

  function cancel() {
    clearReveal()
    layout.forEach(animation => animation.cancel())
    layout = []
    before = origin = undefined
  }

  function prepare(move: boolean, point?: Point) {
    if (reduced.matches) return
    if (move) {
      before = measure(frame)
      layout.forEach(animation => animation.cancel())
      layout = []
    }
    if (!point) return
    // A paleta sozinha conserva a geometria. Leia antes de alterar o DOM.
    origin = move ? point : { ...point, bounds: frame.getBoundingClientRect() }
    // A cópia só guarda as cores anteriores durante a revelação. Ao interromper,
    // a máscara visível fica congelada atrás do próximo tema.
    const layer = frame.cloneNode(true) as HTMLElement
    if (reveal) {
      layer.style.clipPath = getComputedStyle(frame).clipPath
      reveal.cancel()
      // Uma seta mantida pressionada pode iniciar várias trocas por segundo.
      // Conserve a base opaca e apenas o recorte mais recente.
      if (backdrop.childElementCount > 1) backdrop.lastElementChild?.remove()
    } else {
      backdrop.replaceChildren()
    }
    backdrop.append(layer)
  }

  function play() {
    if (before) {
      const after = measure(frame)
      before.forEach(({ element, rect, lines }, index) => {
        const next = after[index]!
        if (lines !== next.lines) {
          layout.push(element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 }))
          return
        }
        const dx = rect.left - next.rect.left
        const dy = rect.top - next.rect.top
        const scale = lines ? rect.height / next.rect.height : 1
        if (dx || dy || scale !== 1) {
          layout.push(element.animate([
            { transform: `translate(${dx}px,${dy}px) scale(${scale})` },
            { transform: 'none' },
          ], { duration: 240, easing: response }))
        }
      })
      before = undefined
    }
    if (!origin) return
    const rect = origin.bounds ?? frame.getBoundingClientRect()
    const x = origin.x - rect.left
    const y = origin.y - rect.top
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
    const circle = (r: number) => ({ clipPath: `circle(${r}px at ${x}px ${y}px)` })
    const animation = frame.animate([circle(0), circle(radius + 1)], {
      duration: 280, easing: 'cubic-bezier(.65,.05,.2,1)',
    })
    origin = undefined
    reveal = animation
    animation.onfinish = () => {
      if (reveal === animation) clearReveal()
    }
  }

  reduced.addEventListener('change', cancel)
  window.addEventListener('resize', cancel)
  return {
    prepare, play,
    dispose() {
      cancel()
      reduced.removeEventListener('change', cancel)
      window.removeEventListener('resize', cancel)
    },
  }
}

export function useAppearanceMotion() {
  const stage = useRef<HTMLDivElement>(null)
  const controller = useRef<ReturnType<typeof motion> | null>(null)
  useLayoutEffect(() => {
    const current = motion(stage.current!)
    controller.current = current
    return () => {
      current.dispose()
      controller.current = null
    }
  }, [])
  useLayoutEffect(() => { controller.current?.play() })
  return { stage, controller }
}
