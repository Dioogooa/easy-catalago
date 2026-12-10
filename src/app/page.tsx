import Link from 'next/link'
import Image from 'next/image'
import { Brand } from './brand'
import { Example } from './example'
import { isSignedIn } from './session'
import './home.css'

export default async function Home() {
  const signedIn = await isSignedIn()
  const brandHref = signedIn ? '/admin' : '/'
  return <div className="platform home">
    <header>
      <Brand href={brandHref}/>
      <Link className="enter" href={signedIn ? '/admin' : '/login'}>
        {signedIn ? 'Minha loja' : 'Entrar'} <span aria-hidden="true">↗</span>
      </Link>
    </header>
    <main>
      <section className="hero">
        <div>
          <h1>Sua vitrine online.<br/>Seus pedidos no <em>WhatsApp.</em></h1>
          <p>Crie sua loja e compartilhe um único link. Seu cliente escolhe os produtos sem cadastro e confirma o envio do pedido no WhatsApp.</p>
          <div className="actions">
            <Link className="primary" href="/cadastro">Criar minha loja →</Link>
            <a href="#exemplo">Ver exemplo ↓</a>
          </div>
          <small>30 dias grátis a partir da primeira publicação.<br/>Depois, <strong>R$ 39 por mês por loja.</strong></small>
        </div>
        <Image src="/vila.svg" alt="" width={540} height={350} priority/>
      </section>
      <section id="exemplo">
        <div className="demo">
          <h2>Da vitrine à mensagem</h2>
          <p>Ajuste as quantidades para ver o pedido. Este exemplo não envia mensagens.</p>
          <Example/>
          <p>O lojista combina o pagamento e confirma a venda com o cliente.</p>
        </div>
      </section>
    </main>
  </div>
}
