import { Check } from 'lucide-react'
import Link from 'next/link'
import { monthlyProPrice } from '@/lib/subscription'

const freeFeatures = [
  'Até 10 produtos',
  'Até 2 categorias',
  'Personalização de banner, logo e cores',
  'Carrinho e mensagem de pedido personalizável no WhatsApp',
  'Acesso a métricas',
]

const proFeatures = [
  'Produtos ilimitados',
  'Categorias e busca na vitrine',
  'Organização de produtos em massa',
  'Sem a marca Easy Catálogo na vitrine com a assinatura ativa',
]

function PlanFeatures({ items }: { items: string[] }) {
  return <ul className="home-plan-features" role="list">
    {items.map(item=><li key={item}><Check size={17} aria-hidden="true"/><span>{item}</span></li>)}
  </ul>
}

export function HomePricing({ signedIn }: { signedIn: boolean }) {
  return <section id="preco" className="home-section" aria-labelledby="home-price-title">
    <div className="home-width">
      <header className="home-price-intro">
        <h2 id="home-price-title" tabIndex={-1}>Preço</h2>
        <p>Publique grátis. Assine quando fizer sentido para sua loja.</p>
        <fieldset className="home-price-switch" aria-label="Período da assinatura Pro">
          <label><input type="radio" name="billing" defaultChecked/><span>Mensal</span></label>
          <label><input type="radio" name="billing" disabled/><span>Anual</span></label>
        </fieldset>
      </header>
      <div className="home-price-grid">
        <article className="home-plan" aria-labelledby="home-free-title">
          <div className="home-plan-heading">
            <h3 id="home-free-title">Plano Free</h3>
            <span className="home-plan-badge">Em preparação</span>
          </div>
          <p className="home-plan-price"><strong>R$ 0</strong></p>
          <p className="home-plan-terms">Sem prazo para expirar e sem cobrança.</p>
          <PlanFeatures items={freeFeatures}/>
        </article>
        <article className="home-plan home-plan-pro" aria-labelledby="home-pro-title">
          <div className="home-plan-heading">
            <h3 id="home-pro-title">Plano Pro</h3>
          </div>
          <p className="home-plan-price"><strong>{monthlyProPrice}</strong> por mês por loja</p>
          <p className="home-plan-terms"><b>30 dias grátis</b> a partir da primeira publicação.</p>
          <PlanFeatures items={proFeatures}/>
          <Link className="primary home-plan-action" href={signedIn ? '/admin' : '/cadastro'}>
            {signedIn ? 'Minha loja' : 'Criar minha loja'} <span aria-hidden="true">→</span>
          </Link>
        </article>
      </div>
    </div>
  </section>
}
