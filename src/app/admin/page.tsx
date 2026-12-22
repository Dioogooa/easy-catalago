import { Plan } from './plan'
import { subscription } from '@/lib/subscription'
import { metrics } from '@/lib/metrics'
import Link from 'next/link'
import Image from 'next/image'
import { CheckCircle2, Circle, ChevronRight, Link2, UserRound, ArrowRight } from 'lucide-react'
import { RegistrationConfirmation, Verification } from './account-forms'
import { prisma } from '@/lib/db/prisma'
import { view } from '@/lib/shop'
import { Editor } from './editor'
import { currentShop, panelSession } from './current'
import { Publication } from './controls'

export const metadata = {title:'Minha loja'}

export default async function Panel() {
  const store = await currentShop()
  const session = await panelSession()
  const {verified,connected,visible,pieces,ready,categories} = view(store)
  const sent = !verified && await prisma.accountLink.count({where:{userId:store.ownerId,kind:'VERIFY',expiresAt:{gt:new Date()}}})
  const plan = subscription(store)
  const live = store.publication === 'PUBLISHED' && !plan.expired
  const suspended = store.publication === 'SUSPENDED'
  const publishedBefore = !!store.firstPublishedAt
  const paused = store.publication === 'DRAFT' && publishedBefore && !plan.expired
  const activity = live || paused ? await metrics(store.id, 7) : null
  const hasActivity = !!activity && (activity.visits > 0 || activity.clicks > 0)
  const status = suspended ? 'Suspensa' : plan.expired ? 'Vitrine indisponível' :
    live ? 'Publicada' : publishedBefore ? 'Pausada' : 'Rascunho'
  const steps = [
    [verified,verified?'E-mail confirmado':'Confirmar e-mail',verified?'/admin/perfil':'#confirmacao'],
    [connected,connected?'WhatsApp configurado':'Configurar WhatsApp','/admin/whatsapp'],
    [!!visible.length,visible.length?'Produto com foto':'Adicionar produto com foto','/admin/produtos'],
  ] as const
  const count = steps.filter(([ok])=>ok).length
  const uncategorizedProducts = pieces.filter(piece=>piece.categoryId===null).length
  const activeProducts = pieces.filter(piece=>piece.status==='ACTIVE').length
  const productSummary = [
    ['Ativos', 'ativos', activeProducts],
    ['Ocultos', 'ocultos', pieces.length-activeProducts],
  ] as const

  return <main className="shop-overview">
    <h1>Minha loja</h1>
    <RegistrationConfirmation key={session?.registrationId} id={session?.registrationId}/>
    <section className="shop-card" aria-labelledby="shop-name">
      <div className="shop-card-identity">
        <span className="badge">{status}</span>
        <h2 id="shop-name">{store.name}</h2>
        <div className="shop-address"><Link2 aria-hidden="true"/> <span>/{store.slug}</span></div>
      </div>
      <Image className="shop-card-art" src="/vila.svg" width={310} height={201} alt=""/>
    </section>
    <Plan plan={plan} compact/>

    <div className="split">
      <section aria-labelledby="publication-checklist">
        <div className="heading">
          <h2 id="publication-checklist">Publicação</h2>
          <strong>{count} de 3</strong>
        </div>
        <progress aria-label="Requisitos concluídos" max={3} value={count}/>
        {steps.map(([ok,title,url])=><Link className="step-link" key={title} href={url}>
          {ok?<CheckCircle2 aria-hidden="true"/>:<Circle aria-hidden="true"/>}
          {title}<ChevronRight aria-hidden="true"/>
        </Link>)}
        {!publishedBefore && <p>Ao publicar, o endereço fica definitivo e começam os 30 dias grátis.</p>}
        <Publication slug={store.slug} live={live} ready={ready && !plan.expired}
          publishedBefore={publishedBefore} suspended={suspended} expired={plan.expired}/>
      </section>
      <section aria-labelledby="shop-settings">
        <h2 id="shop-settings">Configurações da vitrine</h2>
        {!suspended && <Editor initial={store.slug} layout={store.settings?.layout??'GRID'} addressLocked={publishedBefore}/>}
        <Link className="step-link" href="/admin/aparencia">Personalizar aparência <ChevronRight aria-hidden="true"/></Link>
      </section>
    </div>

    {activity && (live || hasActivity || activity.carts > 0) && <section className="shop-activity" aria-labelledby="shop-activity">
      <div className="heading">
        <div>
          <h2 id="shop-activity">Atividade da vitrine</h2>
          <p>Últimos 7 dias</p>
        </div>
        <Link className="primary shop-overview-action" href="/admin/metricas?dias=7">Ver métricas</Link>
      </div>
      <dl className="shop-activity-counts">
        <div>
          <dt>Sessões com visita</dt>
          <dd>{activity.visits.toLocaleString('pt-BR')}</dd>
        </div>
        <div>
          <dt>Sessões com clique no WhatsApp</dt>
          <dd>{activity.clicks.toLocaleString('pt-BR')}</dd>
        </div>
      </dl>
      {live && !hasActivity && <p>Compartilhe o link para receber as primeiras visitas.</p>}
    </section>}

    {!verified && <div id="confirmacao"><Verification active={!!sent}/></div>}
    {pieces.some(piece=>!piece.image) && <section><h2>Produtos sem imagem</h2>
      <p>Estes itens ficam ocultos até receberem uma imagem.</p>
      <Link href="/admin/produtos">Corrigir nos produtos</Link>
    </section>}
    <section aria-labelledby="shop-products">
      <div className="heading">
        <h2 id="shop-products">Produtos</h2>
        <Link className="primary shop-overview-action" href="/admin/produtos">Gerenciar produtos</Link>
      </div>
      <div className="shop-summary-counts">
        {productSummary.map(([label,filter,total])=><Link href={`/admin/produtos?status=${filter}`} key={filter}>
          <span>{label}</span>
          <strong>{total.toLocaleString('pt-BR')}</strong>
        </Link>)}
      </div>
    </section>
    <section aria-labelledby="shop-categories">
      <div className="heading">
        <h2 id="shop-categories">Categorias</h2>
        <Link className="primary shop-overview-action" href="/admin/categorias">Gerenciar categorias</Link>
      </div>
      <dl className="shop-summary-counts">
        <div>
          <dt>Total de categorias</dt>
          <dd>{categories.length.toLocaleString('pt-BR')}</dd>
        </div>
        {uncategorizedProducts>0 && <div>
          <dt>Produtos sem categoria</dt>
          <dd>{uncategorizedProducts.toLocaleString('pt-BR')}</dd>
        </div>}
      </dl>
    </section>
    <section className="shop-profile" aria-labelledby="shop-profile">
      <div className="shop-profile-identity">
        <div className="shop-profile-icon"><UserRound aria-hidden="true"/></div>
        <div>
          <h2 id="shop-profile">Meu perfil</h2>
          <p>Edite seu nome, e-mail e endereço.</p>
        </div>
      </div>
      <Link className="primary shop-overview-action" href="/admin/perfil">Editar perfil <ArrowRight aria-hidden="true"/></Link>
    </section>
  </main>
}
