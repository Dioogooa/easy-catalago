export const desktopNavigation = '(width > 1080px)'

const links = [
  ['exemplo', 'Exemplo'],
  ['como-funciona', 'Como funciona'],
  ['recursos', 'Recursos'],
  ['preco', 'Preço'],
  ['duvidas', 'Dúvidas'],
] as const

export function HomeLinks({onNavigate}: {onNavigate?: (id:string)=>void}) {
  return links.map(([id, label]) => (
    <a key={id} href={'#' + id} onClick={onNavigate && (event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      onNavigate(id)
    })}>{label}</a>
  ))
}
