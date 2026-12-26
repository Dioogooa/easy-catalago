import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import localFont from 'next/font/local'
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

const displayFont = localFont({
  src: [
    { path: './fonts/instrument-serif.woff2', style: 'normal', weight: '400' },
    { path: './fonts/instrument-serif-italic.woff2', style: 'italic', weight: '400' },
  ],
  variable: '--home-display',
  adjustFontFallback: 'Times New Roman',
  fallback: ['Georgia', 'serif'],
})

const bodyFont = localFont({
  src: './fonts/dm-sans.woff2',
  weight: '400 700',
  variable: '--home-sans',
  fallback: ['system-ui', 'sans-serif'],
})

export default async function Home() {
  const signedIn = await isSignedIn()
  const supportNumber = process.env.SUPPORT_WHATSAPP_NUMBER?.trim().replace(/^\+/, '') || '5562999867702'
  const supportUrl = /^[1-9]\d{7,14}$/.test(supportNumber) ? `https://wa.me/${supportNumber}` : null
  const account = signedIn ? { label: 'Minha loja', href: '/admin' } : { label: 'Entrar', href: '/login' }

  return <div className={`platform home ${displayFont.variable} ${bodyFont.variable}`}>
    <a className="home-skip" href="#conteudo">Pular para o conteúdo</a>
    <HomeHeader>
      <div className="home-header-inner">
        <Brand href={signedIn ? '/admin' : '/'} reload={!signedIn}/>
        <nav className="home-desktop-nav" aria-label="Seções da página inicial"><HomeLinks/></nav>
        <Link className="home-enter" href={account.href}>
          {account.label} <ArrowUpRight size={16} aria-hidden="true"/>
        </Link>
        <HomeMobileMenu/>
      </div>
    </HomeHeader>
    <main id="conteudo" tabIndex={-1}>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <p className="home-kicker">Catálogo digital para lojistas</p>
          <h1 id="home-title">Sua vitrine online. <span>Seus pedidos no <em>WhatsApp.</em></span></h1>
          <p className="home-hero-lead">Crie sua loja e compartilhe o link. Seu cliente escolhe os produtos sem cadastro e revisa o pedido antes de enviar pelo WhatsApp.</p>
          <div className="home-actions">
            <Link className="home-button home-button-dark" href={signedIn ? '/admin' : '/cadastro'} aria-describedby="hero-trial">
              {signedIn ? 'Minha loja' : 'Criar minha loja'} <ArrowRight size={17} aria-hidden="true"/>
            </Link>
            <a className="home-text-link" href="#exemplo">Ver exemplo <ArrowDown size={16} aria-hidden="true"/></a>
          </div>
          <small id="hero-trial">30 dias grátis a partir da primeira publicação.</small>
        </div>
        <HomeCatalogPreview/>
      </section>
      <section id="exemplo" className="home-section" aria-labelledby="home-example-title">
        <div className="home-demo">
          <div className="home-demo-intro">
            <p className="home-kicker">Demonstração interativa</p>
            <h2 id="home-example-title" tabIndex={-1}>Da vitrine <em>à mensagem</em></h2>
            <p>Ajuste as quantidades para ver o pedido. O lojista combina o pagamento e confirma a venda com o cliente.</p>
          </div>
          <Example/>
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
