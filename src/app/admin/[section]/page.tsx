import { notFound } from 'next/navigation'
import { currentShop } from '../current'
import { view } from '@/lib/shop'
import { readFavoritePalettes } from '@/lib/design'
import { Categories, Inventory } from '../inventory'
import { Appearance, WhatsApp } from '../settings'

export default async function Section({params}:{params:Promise<{section:string}>}) {
  const {section} = await params
  const store = await currentShop()
  const {theme,bannerImage,showHero,contact,categories,pieces,visible,connected,name} = view(store)
  switch (section) {
    case 'produtos': return <Inventory pieces={pieces} contact={contact} categories={categories}/>
    case 'categorias': return <Categories items={categories}/>
    case 'aparencia': return <Appearance initial={theme} bannerImage={bannerImage} showHero={showHero} name={name} pieces={visible} info={contact}
      favorites={readFavoritePalettes(store.settings?.design)}
      categories={store.settings?.showCategories?categories:[]}/>
    case 'whatsapp': return <WhatsApp initial={contact} piece={visible[0]} connected={connected}/>
    default: notFound()
  }
}
