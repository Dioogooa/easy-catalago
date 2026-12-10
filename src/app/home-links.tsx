const links = [
  ['exemplo', 'Exemplo'],
  ['como-funciona', 'Como funciona'],
  ['recursos', 'Recursos'],
  ['preco', 'Preço'],
  ['duvidas', 'Dúvidas'],
] as const

export function HomeLinks({onNavigate}: {onNavigate?: (id:string)=>void}) {
  return links.map(([id,label])=><a key={id} href={'#'+id} onClick={onNavigate ? event=>{
    if (!event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) onNavigate(id)
  } : undefined}>{label}</a>)
}
