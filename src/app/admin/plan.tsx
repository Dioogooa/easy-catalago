import { CalendarDays } from 'lucide-react'
import { monthlyProPrice, subscription, zone } from '@/lib/subscription'

export function Plan({ plan, compact = false }: { plan: ReturnType<typeof subscription>; compact?: boolean }) {
  const { end, paid, remaining, expired } = plan
  if (!end) return compact ? <aside className="plan plan-compact" aria-label="Plano atual">
    <CalendarDays aria-hidden="true"/>
    <div><strong>Teste grátis · 30 dias</strong><div>Começa na primeira publicação.</div></div>
  </aside> : null
  const date = end.toLocaleString('pt-BR', { timeZone: zone, dateStyle: 'short', timeStyle: 'short' })
  const label = paid ? 'Assinatura' : 'Teste grátis'
  return <aside className={'plan' + (compact ? ' plan-compact' : '') + (remaining <= 7 ? ' due' : '')} aria-label="Plano atual">
    <CalendarDays aria-hidden="true"/>
    <div>
      <strong>{label} · {expired ? 'Prazo encerrado' : remaining === 1 ? 'Último dia' : remaining + ' dias restantes'}</strong>
      <div>Vencimento em {date} (Brasília) · {monthlyProPrice} por mês por loja</div>
      {remaining <= 7 && <div>{expired ? 'Vitrine indisponível. ' : 'A vitrine será pausada ao vencer. '}
        Peça a confirmação da assinatura ao responsável pelo Easy Catálogo.</div>}
    </div>
  </aside>
}
