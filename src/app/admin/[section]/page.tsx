import { notFound } from 'next/navigation'
import { currentShop } from '../current'
import { hasPublicShowcase, view } from '@/lib/shop'
import { readFavoritePalettes } from '@/lib/design'
import { Inventory } from '../inventory'
import { Categories } from '../categories'
import { Appearance, WhatsApp } from '../settings'

export default async function Section({params,searchParams}:{
  params:Promise<{section:string}>
  searchParams:Promise<{status?:string | string[]}>
}) {
  const {section} = await params
  const store = await currentShop()
  const shop = view(store)
  const {theme,bannerImage,showHero,contact,categories,pieces,visible,connected,name} = shop
  switch (section) {
    case 'produtos': {
      const {status} = await searchParams
      const filter = status === 'ativos' ? 'Ativos' : status === 'ocultos' ? 'Ocultos' : 'Todos'
      return <Inventory key={filter} pieces={pieces} contact={contact} categories={categories} initialVisibility={filter}
        publicShowcase={hasPublicShowcase(store,shop)}/>
    }
    case 'categorias': {
      const productCounts: Record<string, number> = {}
      for (const {categoryId} of pieces) {
        if (categoryId) productCounts[categoryId] = (productCounts[categoryId] ?? 0) + 1
      }
      return <Categories items={categories} productCounts={productCounts} pieces={pieces}/>
    }
    case 'aparencia': return <Appearance initial={theme} bannerImage={bannerImage} showHero={showHero} name={name} pieces={visible} info={contact}
      favorites={readFavoritePalettes(store.settings?.design)}
      categories={store.settings?.showCategories?categories:[]}/>
    case 'whatsapp': return <WhatsApp initial={contact} piece={visible[0]} connected={connected}/>
    default: notFound()
  }
}
