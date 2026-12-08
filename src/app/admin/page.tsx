import { Plan } from './plan'
import { subscription } from '@/lib/subscription'
import Link from 'next/link'
import Image from 'next/image'
import { CheckCircle2, Circle, ChevronRight, Plus, Link2, ChartNoAxesColumn } from 'lucide-react'
import { Verification } from './account-forms'
import { prisma } from '@/lib/db/prisma'
import { view } from '@/lib/shop'
import { Editor } from './editor'
import { currentShop } from './current'
import { Publication } from './controls'

export const metadata = {title:'Minha loja'}

export default async function Panel() {
  const store = await currentShop()
  const {verified,connected,visible,pieces,ready} = view(store)
  const sent = !verified && await prisma.accountLink.count({where:{userId:store.ownerId,kind:'VERIFY',expiresAt:{gt:new Date()}}})
  const plan = subscription(store)
  const live = store.publication==='PUBLISHED' && !plan.expired
  const suspended = store.publication==='SUSPENDED'
  const steps = [
    [verified,verified?'E-mail confirmado':'Confirmar e-mail',verified?'/admin/perfil':'#confirmacao'],
    [connected,connected?'WhatsApp configurado':'Configurar WhatsApp','/admin/whatsapp'],
    [!!visible.length,visible.length?'Produto com foto':'Adicionar produto com foto','/admin/produtos'],
  ] as const
  const count = steps.filter(([ok])=>ok).length
  return <main>
    <div className="heading"><h1>Minha loja</h1><div className="bar">
      <Link href="/admin/metricas" className="outline"><ChartNoAxesColumn aria-hidden="true"/> Métricas</Link>
      <Link href="/admin/produtos" className="outline"><Plus aria-hidden="true"/> Gerenciar produtos</Link>
    </div></div>
    <div className="shop-card">
      <div><span className="badge">{live?'Publicada':suspended?'Suspensa':store.firstPublishedAt?'Pausada':'Rascunho'}</span>
        <h2>{store.name}</h2><div><Link2/> /{store.slug}</div></div>
      <Image src="/vila.svg" width={310} height={201} alt=""/>
    </div>
    <Plan plan={plan}/>
    <div className="split">
      <section>
        <div className="heading"><h2>{live?'Vitrine no ar':'Publicação'}</h2><strong>{count} de 3</strong></div>
        <progress aria-label="Requisitos concluídos" max={3} value={count}/>
        {steps.map(([ok,title,url])=><Link className="step-link" key={title} href={url}>
          {ok?<CheckCircle2/>:<Circle/>}{title}<ChevronRight/></Link>)}
        {!store.firstPublishedAt && <p>Ao publicar, o endereço fica definitivo e começam os 30 dias grátis.</p>}
        <Publication slug={store.slug} live={live} ready={ready && !plan.expired} suspended={suspended}/>
      </section>
      <section><h2>Configurações da vitrine</h2>
        {!suspended&&!store.firstPublishedAt ? <Editor initial={store.slug} layout={store.settings?.layout??'GRID'}/> :
          <p>Endereço reservado <strong>/{store.slug}</strong></p>}
        <Link className="step-link" href="/admin/aparencia">Personalizar aparência <ChevronRight/></Link>
      </section>
    </div>
    {!verified && <div id="confirmacao"><Verification active={!!sent}/></div>}
    {pieces.some(p=>!p.image) && <section><h2>Produtos sem imagem</h2>
      <p>Estes itens ficam ocultos até receberem uma imagem.</p><Link href="/admin/produtos">Corrigir nos produtos</Link></section>}
  </main>
}
