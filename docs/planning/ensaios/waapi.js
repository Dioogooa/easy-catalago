export function mount(steps, anchor, locked) {
  const animations = steps.map(({el,x,y,rotation,scale,start,end}) => {
    const transform = 'translate('+x+'px,'+y+'px) rotate('+rotation+'deg) scale('+scale+')'
    const anim = el.animate([{transform,offset:0},{transform,offset:start},{transform:'translate(0px,0px) rotate(0deg) scale(1)',offset:end},{transform:'none',offset:1}],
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
