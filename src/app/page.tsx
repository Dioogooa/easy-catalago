import Link from 'next/link'
import { HomeCatalogPreview } from './home-catalog-preview'
import { Brand } from './brand'
import { HomeFaq } from './home-faq'
import { HomeFooter } from './home-footer'
import { HomeHeader } from './home-header'
import { HomeLinks } from './home-links'
import { HomeMobileMenu } from './home-mobile-menu'
import { HomePublishSteps } from './home-publish-steps'
import { HomePricing } from './home-pricing'
import { HomeResources } from './home-resources'
import { HomeStableLink } from './home-stable-link'
import { Example } from './example'
import { isSignedIn } from './session'
import './home.css'

export default async function Home() {
  const signedIn = await isSignedIn()
  const supportNumber = process.env.SUPPORT_WHATSAPP_NUMBER?.trim().replace(/^\+/, '') || '5562999867702'
  const supportUrl = /^[1-9]\d{7,14}$/.test(supportNumber) ? `https://wa.me/${supportNumber}` : null
  const account = signedIn ? {label:'Minha loja',href:'/admin'} : {label:'Entrar',href:'/login'}
  return <div className="platform home">
    <HomeHeader>
      <div className="home-header-inner">
        <Brand href={signedIn ? '/admin' : '/'} reload={!signedIn}/>
        <nav className="home-desktop-nav" aria-label="Seções da página inicial"><HomeLinks/></nav>
        <Link className="enter" href={account.href}>
          {account.label} <span aria-hidden="true">↗</span>
        </Link>
        <HomeMobileMenu/>
      </div>
    </HomeHeader>
    <main>
      <section className="hero" aria-labelledby="home-title">
        <div>
          <h1 id="home-title">Sua vitrine online.<br/>Seus pedidos no <em>WhatsApp.</em></h1>
          <p>Crie sua loja e compartilhe um único link. Seu cliente escolhe os produtos sem cadastro e confirma o envio do pedido no WhatsApp.</p>
          <div className="actions">
            <Link className="primary" href="/cadastro" aria-describedby="hero-trial">Criar minha loja <span aria-hidden="true">→</span></Link>
            <a href="#exemplo">Ver exemplo <span aria-hidden="true">↓</span></a>
          </div>
          <small id="hero-trial">30 dias grátis a partir da primeira publicação.</small>
        </div>
        <HomeCatalogPreview/>
      </section>
      <section id="exemplo">
        <div className="demo">
          <h2 tabIndex={-1}>Da vitrine à mensagem</h2>
          <p>Ajuste as quantidades para ver o pedido.</p>
          <Example/>
          <p>O lojista combina o pagamento e confirma a venda com o cliente.</p>
        </div>
      </section>
      <HomePublishSteps/>
      <HomeStableLink/>
      <HomeResources/>
      <HomePricing signedIn={signedIn}/>
      <HomeFaq signedIn={signedIn} supportUrl={supportUrl}/>
    </main>
    <HomeFooter signedIn={signedIn} supportUrl={supportUrl}/>
  </div>
}
