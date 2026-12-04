import { notFound } from 'next/navigation'
import { currentShop } from '../current'
import { view } from '@/lib/shop'
import { Categories, Inventory } from '../inventory'
import { Appearance, WhatsApp } from '../settings'

export default async function Section({params}:{params:Promise<{section:string}>}) {
  const {section} = await params
  const store = await currentShop()
  const {theme,contact,categories,pieces,visible,connected,name} = view(store)
  switch (section) {
    case 'produtos': return <Inventory pieces={pieces} contact={contact} categories={categories}/>
    case 'categorias': return <Categories items={categories}/>
    case 'aparencia': return <Appearance initial={theme} name={name} pieces={visible} info={contact}
      categories={store.settings?.showCategories?categories:[]}/>
    case 'whatsapp': return <WhatsApp initial={contact} piece={visible[0]} connected={connected}/>
    case 'metricas': return <main><h1>Métricas</h1><section><h2>Coleta ainda indisponível</h2>
      <p>As visitas e sessões com clique no WhatsApp aparecerão aqui quando a coleta estiver ativa.</p></section></main>
    default: notFound()
  }
}
