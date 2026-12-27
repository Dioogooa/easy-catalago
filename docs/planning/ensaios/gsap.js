import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function mount(steps, anchor, locked) {
  const timeline = gsap.timeline({paused:true})
  for (const {el,x,y,rotation,scale,start,end} of steps) {
    timeline.fromTo(el, {x,y,rotation,scale},
      {x:0,y:0,rotation:0,scale:1,duration:end-start,ease:'none'},start)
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
