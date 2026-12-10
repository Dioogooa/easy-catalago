import Link from 'next/link'
import { HomeCatalogPreview } from './home-catalog-preview'
import { Brand } from './brand'
import { HomeHeader } from './home-header'
import { HomeLinks } from './home-links'
import { HomeMobileMenu } from './home-mobile-menu'
import { Example } from './example'
import { exampleShop } from './example-catalog'
import { isSignedIn } from './session'
import './home.css'

export default async function Home() {
  const signedIn = await isSignedIn()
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
      <section id="como-funciona" className="home-section">
        <div className="home-width">
          <h2 tabIndex={-1}>Como funciona</h2>
          <ol className="home-items home-steps">
            <li>
              <h3>Crie sua loja</h3>
              <p>Faça o cadastro e confirme seu e-mail. A loja começa como rascunho.</p>
            </li>
            <li>
              <h3>Configure o WhatsApp e adicione um produto</h3>
              <p>Informe o número que recebe os pedidos. Para cadastrar a primeira peça, basta uma foto.</p>
            </li>
            <li>
              <h3>Publique e compartilhe seu link</h3>
              <p>Coloque o endereço na bio do Instagram ou no Status do WhatsApp.</p>
              <figure className="home-share-example">
                <figcaption>Exemplo de bio no Instagram</figcaption>
                <div className="home-share-profile">
                  <span className="home-share-avatar" aria-hidden="true">A</span>
                  <div><b>{exampleShop.name}</b><p>Veja as peças e faça seu pedido pelo WhatsApp.</p></div>
                </div>
                <span className="home-share-address">/atelie-aurora</span>
              </figure>
            </li>
          </ol>
        </div>
      </section>
      <section id="recursos" className="home-section">
        <div className="home-width">
          <h2 tabIndex={-1}>Recursos</h2>
          <div className="home-items">
            <div><h3>Vitrine com a sua marca</h3><p>Personalize logo, cores, banner e exibição em grade ou lista.</p></div>
            <div><h3>Catálogo organizado</h3><p>Agrupe produtos por categoria e escolha a ordem em que aparecem.</p></div>
            <div><h3>Métricas da vitrine</h3><p>Acompanhe sessões com visita e sessões com clique no WhatsApp.</p></div>
          </div>
        </div>
      </section>
      <section id="preco" className="home-section">
        <div className="home-width home-price">
          <div>
            <h2 tabIndex={-1}>Preço</h2>
            <p><strong>R$ 39</strong> por mês por loja</p>
            <p>Os primeiros 30 dias são grátis, contados a partir da primeira publicação.</p>
          </div>
          <Link className="primary" href={signedIn ? '/admin' : '/cadastro'}>
            {signedIn ? 'Minha loja' : 'Criar minha loja'}
          </Link>
        </div>
      </section>
      <section id="duvidas" className="home-section">
        <div className="home-width">
          <h2 tabIndex={-1}>Perguntas frequentes</h2>
          <div className="home-faq">
            <details><summary>O cliente precisa criar conta?</summary><p>O cliente pode escolher os produtos e montar o pedido sem cadastro.</p></details>
            <details><summary>Quando começa o teste grátis?</summary><p>O teste de 30 dias começa na primeira publicação da vitrine.</p></details>
            <details><summary>Como funciona o pagamento do pedido?</summary><p>O lojista combina o pagamento e confirma a venda com o cliente pelo WhatsApp.</p></details>
          </div>
        </div>
      </section>
    </main>
  </div>
}
