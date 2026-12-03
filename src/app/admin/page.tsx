import { redirect, notFound } from 'next/navigation'
import { auth, signOut } from '@/auth'
import { prisma } from '@/lib/db/prisma'
import { Brand } from '../brand'
import { Editor } from './editor'
import './panel.css'

export const metadata = { title: 'Minha loja' }

export default async function Panel() {
  const ownerId = (await auth())?.user?.id
  if (!ownerId) redirect('/login')
  const store = await prisma.store.findUnique({
    where: { ownerId },
    include: { settings: true, products: { where: { imageKey: null }, select: { reference: true, name: true } } },
  })
  if (!store) notFound()
  const status = { DRAFT:'Rascunho', PUBLISHED:'Publicada', SUSPENDED:'Suspensa' }
  return <div className="platform panel">
    <header><Brand/><form action={async () => { 'use server'; await signOut({ redirectTo:'/login' }) }}>
      <button className="text-button">Sair</button>
    </form></header>
    <main>
      <span className="badge">{status[store.publication]}</span>
      <h1>{store.name}</h1>
      <p>Endereço reservado <strong>/{store.slug}</strong></p>
      {store.publication === 'DRAFT' && !store.firstPublishedAt && <section>
        <h2>Configurações da vitrine</h2>
        <Editor initial={store.slug} layout={store.settings?.layout ?? 'GRID'}/>
      </section>}
      {store.products.length > 0 && <section><h2>Produtos sem imagem</h2>
        <p>Estes itens ficam ocultos até receberem uma imagem.</p>
        <ul>{store.products.map(p => <li key={p.reference}>{p.reference} {p.name}</li>)}</ul>
      </section>}
    </main>
  </div>
}
