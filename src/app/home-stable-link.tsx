import Image from 'next/image'
import { Link2, Pencil, Store } from 'lucide-react'
import { currency } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'
import { HomeLinkMotion } from './home-link-motion'

export function HomeStableLink() {
  const [product] = exampleShop.items
  const previousPrice = currency(69.9)
  const currentPrice = currency(product.cents / 100)

  return <section className="home-section home-stable-link-section" aria-labelledby="home-stable-link-title">
    <div className="home-width home-stable-link">
      <div className="home-stable-link-copy">
        <h2 id="home-stable-link-title">Mudou o preço? <em>O link continua o mesmo.</em></h2>
        <p>Atualize o catálogo no painel. Quem abrir o link da bio ou de uma conversa antiga já vê os preços novos.</p>
      </div>
      <HomeLinkMotion>
        <div className="home-link-cards">
          <figure className="home-link-card" aria-labelledby="home-link-panel">
            <figcaption id="home-link-panel"><Pencil size={16} aria-hidden="true"/> No painel</figcaption>
            <div className="home-link-product">
              <Image src={product.img} alt="" width={56} height={56}/>
              <b>{product.name}</b>
            </div>
            <dl className="home-link-prices">
              <div><dt>Preço anterior</dt><dd><s>{previousPrice}</s></dd></div>
              <div><dt>Novo preço</dt><dd><strong className="home-link-price-mark">{currentPrice}</strong></dd></div>
            </dl>
          </figure>
          <figure className="home-link-card home-link-store" aria-labelledby="home-link-shopfront">
            <figcaption id="home-link-shopfront"><Store size={16} aria-hidden="true"/> Na vitrine</figcaption>
            <div className="home-link-product">
              <Image src={product.img} alt="" width={56} height={56}/>
              <b>{product.name}</b>
            </div>
            <p className="home-link-live-price"><strong className="home-link-price-mark">{currentPrice}</strong></p>
          </figure>
        </div>
        <p className="home-link-address">
          <Link2 size={17} aria-hidden="true"/> Mesmo endereço <strong>{exampleShop.path}</strong>
        </p>
      </HomeLinkMotion>
    </div>
  </section>
}
