'use client'

import { ArrowRight, Check, ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { annualProPrice, monthlyProPrice } from '@/lib/subscription'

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

function PlanActionBorder() {
  return <svg className="home-plan-action-border" aria-hidden="true" viewBox="0 0 200 48" preserveAspectRatio="none">
    <rect x="1" y="1" width="198" height="46" rx="10" pathLength="100" vectorEffect="non-scaling-stroke"/>
  </svg>
}

export function HomePricing({ signedIn }: { signedIn: boolean }) {
  const [annual, setAnnual] = useState(false)
  const [showFreeInfo, setShowFreeInfo] = useState(false)

  return <section id="preco" className="home-section" aria-labelledby="home-price-title">
    <div className="home-width">
      <header className="home-price-intro">
        <h2 id="home-price-title" tabIndex={-1}>Preço</h2>
        <p><span>Publique grátis.</span>{' '}<span>Cresça no seu ritmo.</span></p>
        <fieldset className="home-price-switch" aria-label="Período da assinatura Pro">
          <label><input type="radio" name="billing" checked={!annual} onChange={()=>setAnnual(false)}/><span>Mensal</span></label>
          <label><input type="radio" name="billing" checked={annual} onChange={()=>setAnnual(true)}/><span>Anual</span></label>
        </fieldset>
      </header>
      <div className="home-price-grid">
        <article className="home-plan home-plan-pro" aria-labelledby="home-pro-title">
          <div className="home-plan-heading">
            <h3 id="home-pro-title">Plano Pro</h3>
          </div>
          <p className="home-plan-price" aria-live="polite" aria-atomic="true">
            <strong>{annual ? annualProPrice : monthlyProPrice}</strong> {annual ? 'por ano por loja' : 'por mês por loja'}
          </p>
          <p className="home-plan-terms"><b>30 dias grátis</b> a partir da primeira publicação.</p>
          <PlanFeatures items={proFeatures}/>
          <Link className="primary home-plan-action" href={signedIn ? '/admin' : '/cadastro'}>
            {signedIn ? 'Minha loja' : 'Criar minha loja'} <ArrowRight className="home-plan-action-icon" size={17} aria-hidden="true"/>
            <PlanActionBorder/>
          </Link>
        </article>
        <article className="home-plan" aria-labelledby="home-free-title">
          <div className="home-plan-heading">
            <h3 id="home-free-title">Plano Free</h3>
            <span className="home-plan-badge">Em preparação</span>
          </div>
          <p className="home-plan-price"><strong>R$ 0</strong></p>
          <p className="home-plan-terms">Sem prazo para expirar e sem cobrança.</p>
          <PlanFeatures items={freeFeatures}/>
          <button type="button" className="home-plan-free-action" aria-expanded={showFreeInfo}
            aria-controls="home-free-details" onClick={()=>setShowFreeInfo(!showFreeInfo)}>
            Sobre o plano Free <ChevronDown className="home-plan-action-icon" size={17} aria-hidden="true"/>
            <PlanActionBorder/>
          </button>
          <p id="home-free-details" className="home-plan-free-details" hidden={!showFreeInfo}>
            O Free ainda está em preparação. Hoje você pode testar a vitrine por 30 dias após publicar.
          </p>
        </article>
      </div>
    </div>
  </section>
}
