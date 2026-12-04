import { subscription } from '@/lib/subscription'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db/prisma'
import { include, view } from '@/lib/shop'
import { Shopfront } from '@/app/shopfront'

export const dynamic = 'force-dynamic'

export default async function StorePage({params}:{params:Promise<{storeSlug:string}>}) {
  const {storeSlug} = await params
  const store = await prisma.store.findUnique({
    where:{slug:storeSlug,publication:'PUBLISHED'},include,
  })
  if (!store || subscription(store).expired) notFound()
  const {ready,name,theme,visible,categories,contact} = view(store)
  if (!ready) notFound()
  return <main><Shopfront name={name} theme={theme} pieces={visible} contact={contact}
    categories={store.settings?.showCategories?categories.filter(c=>visible.some(p=>p.categoryId===c.id)):[]}/></main>
}
