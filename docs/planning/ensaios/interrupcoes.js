const reduced = matchMedia('(prefers-reduced-motion:reduce)')

for (const details of document.querySelectorAll('#duvidas details')) {
  const summary = details.querySelector('summary')
  const answer = details.querySelector('div')
  let expanded = details.open
  let animation

  function settle() {
    animation?.cancel()
    animation = null
    details.open = expanded
  }

  function toggle() {
    const from = details.open ? answer.getBoundingClientRect().height : 0
    animation?.cancel()
    summary.setAttribute('aria-expanded',String(expanded))
    answer.inert = !expanded
    if (reduced.matches) return settle()
    details.open = true
    const to = expanded ? answer.scrollHeight : 0
    const duration = Math.min(expanded ? 320 : 230,Math.max(expanded ? 180 : 160,Math.abs(from-to)*1.4))
    const current = answer.animate([{height:from+'px'},{height:to+'px'}],
      {duration,easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'})
    animation = current
    current.onfinish = () => {
      if (animation === current) settle()
    }
  }

  summary.onclick = event => {
    event.preventDefault()
    expanded = !expanded
    toggle()
  }
  reduced.addEventListener('change',settle)
  let width
  new ResizeObserver(([entry]) => {
    const nextWidth = entry.contentRect.width
    if (width && nextWidth && width !== nextWidth && animation && expanded) toggle()
    if (nextWidth) width = nextWidth
  }).observe(answer.firstElementChild)
}

const preview = document.getElementById('vitrine')
let response
function respond() {
  response?.cancel()
  if (reduced.matches) return
  const title = preview.querySelector('h4')
  response = title.animate([{opacity:.5,translate:'0 8px'},{opacity:1,translate:'0 0'}],
    {duration:240,easing:'ease-out'})
}
preview.addEventListener('change',respond)
preview.addEventListener('click',event => {
  if (event.target.closest('.home-demo-reset')) respond()
})
reduced.addEventListener('change',() => response?.cancel())
