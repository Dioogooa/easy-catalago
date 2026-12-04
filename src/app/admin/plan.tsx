import { CalendarDays } from 'lucide-react'
import { subscription, zone } from '@/lib/subscription'

export function Plan({ plan }: { plan: ReturnType<typeof subscription> }) {
  const { end, paid, remaining, expired } = plan
  if (!end) return null
  const date = end.toLocaleString('pt-BR', { timeZone: zone, dateStyle: 'short', timeStyle: 'short' })
  const label = paid ? 'Assinatura' : 'Teste grátis'
  return <aside className={'plan' + (remaining <= 7 ? ' due' : '')}>
    <CalendarDays/>
    <div>
      <strong>{label} · {expired ? 'Prazo encerrado' : remaining === 1 ? 'Último dia' : remaining + ' dias restantes'}</strong>
      <div>Vencimento em {date} (Brasília) · R$ 39 por mês por loja</div>
      {remaining <= 7 && <div>{expired ? 'Vitrine indisponível. ' : 'A vitrine será pausada ao vencer. '}
        Peça a confirmação da assinatura ao responsável pelo Easy Catálogo.</div>}
    </div>
  </aside>
}
