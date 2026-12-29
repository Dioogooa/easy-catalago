import Image from 'next/image'
import { ArrowRight, BarChart3, Link2 } from 'lucide-react'
import { currency } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'

export function HomeStableLink() {
  const [product] = exampleShop.items

  return <section className="home-width home-section home-stable-link" aria-labelledby="home-stable-link-title">
    <div>
      <h2 id="home-stable-link-title">Mudou o preço? <em>O link continua o mesmo.</em></h2>
      <p>Atualize o catálogo no painel. Quem abrir o link da bio ou de uma conversa antiga já vê o preço novo.</p>
    </div>
    <div>
      <figure className="home-link-edit">
        <figcaption><Link2 size={18} aria-hidden="true"/> Mesmo endereço <strong>{exampleShop.path}</strong></figcaption>
        <div className="home-link-row">
          <div className="home-link-product">
            <Image src={product.img} alt="" width={64} height={64}/>
            <b>{product.name}<small>#{product.ref}</small></b>
          </div>
          <dl>
            <div><dt>Antes</dt><dd><s>{currency(69.90)}</s></dd></div>
            <div><dt>Agora</dt><dd><ArrowRight size={20} aria-hidden="true"/><strong>{currency(product.cents / 100)}</strong></dd></div>
          </dl>
        </div>
      </figure>
      <div className="home-link-metric">
        <BarChart3 size={24} aria-hidden="true"/>
        <p><strong>Acompanhe as sessões com clique no WhatsApp.</strong> Vários cliques na mesma sessão contam uma vez no período. Você combina o pagamento e confirma a venda com o cliente.</p>
      </div>
    </div>
  </section>
}
