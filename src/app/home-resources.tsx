import { MessageCircle } from 'lucide-react'
import { buildWhatsAppMessage } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'
import { HomeCatalogPreview } from './home-catalog-preview'

const [shirt, bag] = exampleShop.items
const sampleMessage = buildWhatsAppMessage({
  phoneNumber: '',
  greeting: 'Olá! Gostaria de pedir',
  items: [
    { reference: shirt.ref, name: shirt.name, price: shirt.cents / 100, quantity: 2 },
    { reference: bag.ref, name: bag.name, price: bag.cents / 100, quantity: 1 },
  ],
  closing: 'Pode confirmar a disponibilidade?',
})

export function HomeResources() {
  return <section id="recursos" className="home-section" aria-labelledby="home-resources-title">
    <div className="home-width">
      <h2 id="home-resources-title" tabIndex={-1}>Recursos</h2>
      <article className="home-resource-brand">
        <div className="home-resource-copy">
          <h3>Vitrine com a sua marca</h3>
          <p>Use seu logo e suas cores para apresentar os produtos em grade ou lista.</p>
        </div>
        <HomeCatalogPreview showcase/>
      </article>
      <div className="home-resources-grid">
        <article className="home-resource-card home-resource-order" aria-labelledby="resource-order-title">
          <div className="home-resource-copy">
            <h3 id="resource-order-title">Várias peças no mesmo pedido</h3>
            <p>O cliente reúne as peças e envia referências e quantidades em uma mensagem pelo WhatsApp.</p>
          </div>
          <div className="home-resource-sample">
            <div className="home-resource-label"><MessageCircle size={17} aria-hidden="true"/> Prévia do pedido</div>
            <p className="home-resource-message">{sampleMessage}</p>
          </div>
        </article>
        <article className="home-resource-copy"><h3>Métricas da vitrine</h3><p>Acompanhe sessões com visita e sessões com clique no WhatsApp.</p></article>
      </div>
    </div>
  </section>
}
