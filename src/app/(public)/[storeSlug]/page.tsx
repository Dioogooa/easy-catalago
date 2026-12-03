import { notFound } from 'next/navigation'
import Image from 'next/image'
import { prisma } from '@/lib/db/prisma'

export const dynamic = 'force-dynamic'

export default async function StorePage({ params }: { params: Promise<{ storeSlug: string }> }) {
  const { storeSlug } = await params
  const store = await prisma.store.findUnique({
    where: { slug: storeSlug, publication: 'PUBLISHED', owner: { emailVerified: { not: null } } },
    select: {
      id: true, name: true, settings: { select: { layout: true, whatsappNumber: true } },
      products: {
        where: { status: 'ACTIVE', imageKey: { not: null } },
        orderBy: { position: 'asc' },
        select: { reference: true, name: true, price: true, imageKey: true },
      },
    },
  })
  if (!store || !/^[1-9]\d{7,14}$/.test(store.settings?.whatsappNumber ?? '')) notFound()
  const items = store.products.flatMap(product => {
    const key = product.imageKey!
    if (key === 'demo.svg') return [{ ...product, src: '/demo.svg' }]
    if (!key.startsWith(store.id + '/') || !/^[\w/-]+\.(webp|png|jpe?g)$/i.test(key)) return []
    return [{ ...product, src: process.env.NEXT_PUBLIC_STORAGE_URL + '/' + key }]
  })
  if (!items.length) notFound()
  const grid = store.settings?.layout !== 'LIST'
  return <main className="mx-auto max-w-5xl p-5 sm:p-10 break-words">
    <h1 className="text-3xl font-bold mb-8">{store.name}</h1>
    <ul className={grid ? 'grid grid-cols-2 md:grid-cols-4 gap-5' : 'grid gap-5'}>
      {items.map(item => <li key={item.reference} className={grid ? '' : 'flex items-center gap-5'}>
        <Image alt={item.name ?? item.reference} width={320} height={320} unoptimized src={item.src}
          className={'object-cover aspect-square rounded-xl '+(grid ? 'w-full' : 'w-24')}/>
        <div className="min-w-0 py-2">
          <p className="text-sm text-gray-600">Ref. {item.reference}</p>
          {item.name && <h2>{item.name}</h2>}
          <strong>{item.price === null ? 'Sob consulta' : item.price.toNumber().toLocaleString('pt-BR',{style:'currency', currency:'BRL'})}</strong>
        </div>
      </li>)}
    </ul>
  </main>
}
