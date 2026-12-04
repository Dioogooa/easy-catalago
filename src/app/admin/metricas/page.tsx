import Link from 'next/link'
import { Eye, ShoppingBag, MessageCircle, CalendarDays } from 'lucide-react'
import { currentShop } from '../current'
import { metrics } from '@/lib/metrics'
import { subscription } from '@/lib/subscription'
import { Plan } from '../plan'
import './metrics.css'

export const metadata = { title: 'Métricas' }
const periods = [1, 7, 30, 90]
const dateLabel = (date: string) => date.split('-').reverse().join('/')
const format = (number: number) => number.toLocaleString('pt-BR', { maximumFractionDigits: 1 })

export default async function Metrics({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const store = await currentShop()
  const requested = (await searchParams).dias
  const days = periods.find(value => String(value) === requested) ?? 30
  const { visits, carts, clicks, converted, from, to } = await metrics(store.id, days)
  const percent = (count: number) => visits ? count * 100 / visits : 0
  const rows = [
    [Eye, 'Visita à vitrine', visits],
    [ShoppingBag, 'Adição ao carrinho', carts],
    [MessageCircle, 'Clique no WhatsApp', clicks],
  ] as const
  return <main className="analytics">
    <div className="heading">
      <h1>Métricas</h1>
      <nav aria-label="Período">
        {periods.map(value => <Link key={value} href={'?dias=' + value}
          aria-current={days === value ? 'page' : undefined}>
          {value === 1 ? 'Hoje' : value + ' dias'}
        </Link>)}
      </nav>
    </div>
    <p className="period"><CalendarDays/> {dateLabel(from)}{from !== to && ' a ' + dateLabel(to)} · Brasília</p>
    <div className="report">
      <section className="rate">
        <h2>Conversão no WhatsApp</h2>
        <div className="dial" style={{ '--rate': percent(converted) + '%' } as React.CSSProperties}>
          <b>{visits ? format(percent(converted)) + '%' : '—'}</b>
        </div>
        {visits ? <div>Sessões com visita e clique no período<br/><b>{format(converted)} de {format(visits)}</b></div> :
          <div><b>Sem visitas</b><br/>Experimente outro período ou compartilhe a vitrine.</div>}
      </section>
      <section className="stages">
        <h2>Sessões por ação</h2>
        <p>Cada sessão conta uma vez por ação no período.</p>
        {rows.map(([Icon, label, count]) => <div className="stage" key={label}>
          <Icon/><span>{label}</span><strong>{format(count)}</strong>
          <div aria-hidden="true"><i style={{ width: (100 * count / Math.max(1, visits, carts, clicks)) + '%' }}/></div>
        </div>)}
        <small>O clique indica que o cliente escolheu continuar no WhatsApp. A confirmação da venda fica com você.</small>
      </section>
    </div>
    <Plan plan={subscription(store)}/>
    <Link className="step-link" href="/admin">Gerenciar publicação e link →</Link>
  </main>
}
