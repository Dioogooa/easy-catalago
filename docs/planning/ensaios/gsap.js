import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function mount(steps, anchor, locked) {
  const timeline = gsap.timeline({paused:true})
  for (const {el,x,y,rotation,scale,start,end,fade} of steps) {
    const from = fade ? {opacity:0} : {x,y,rotation,scale}
    const to = fade ? {opacity:1} : {x:0,y:0,rotation:0,scale:1}
    timeline.fromTo(el,from,{...to,duration:end-start,ease:'none'},start)
  }
  const render = p => timeline.time(locked() ? 1 : p)
  const trigger = ScrollTrigger.create({
    trigger: anchor, start:'top 90%', end:'top 18%',
    onUpdate:self => render(self.progress),
    onRefresh:self => render(self.progress)
  })
  render(trigger.progress)
  return {
    update:() => render(trigger.progress),
    dispose() {
      trigger.kill()
      timeline.revert()
    }
  }
}
