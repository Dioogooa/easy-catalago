export function mount(steps, anchor, locked) {
  const animations = steps.map(({el,x,y,rotation,scale,start,end,fade}) => {
    const transform = 'translate('+x+'px,'+y+'px) rotate('+rotation+'deg) scale('+scale+')'
    const from = fade ? {opacity:0} : {transform}
    const to = fade ? {opacity:1} : {transform:'translate(0px,0px) rotate(0deg) scale(1)'}
    const anim = el.animate([from,{...from,offset:start},{...to,offset:end},to],
      {duration:1000,fill:'both'})
    anim.pause()
    return anim
  })
  const top = anchor.getBoundingClientRect().top + scrollY
  function update() {
    const p = (.90*innerHeight-top+scrollY)/(.72*innerHeight)
    const time = locked() ? 1000 : Math.max(0,Math.min(1,p))*1000
    for (const anim of animations) anim.currentTime = time
  }
  update()
  addEventListener('scroll',update,{passive:true})
  return {
    update,
    dispose() {
      removeEventListener('scroll',update)
      animations.forEach(a => a.cancel())
    }
  }
}
