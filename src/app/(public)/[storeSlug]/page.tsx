import { notFound } from 'next/navigation'
import { publicShop } from '@/lib/public-shop'
import { Storefront } from '@/app/storefront'

export const dynamic = 'force-dynamic'

export default async function StorePage({ params }: { params: Promise<{ storeSlug: string }> }) {
  const { storeSlug } = await params
  const shop = await publicShop(storeSlug)
  if (!shop) notFound()
  return <Storefront key={shop.id} storeId={shop.id} slug={storeSlug} name={shop.name}
    theme={shop.theme} categories={shop.categories} initial={shop.snapshot}/>
}
