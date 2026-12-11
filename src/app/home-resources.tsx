import { BarChart3, MessageCircle } from 'lucide-react'
import { fallback, type Piece, type Theme } from '@/lib/catalog'
import { designSchema } from '@/lib/design'
import { buildWhatsAppMessage } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'
import { Shopfront } from './shopfront'

const sampleTheme: Theme = {
  ...fallback,
  design: designSchema.parse({ nameSize: 30 }),
  pro: false,
  platform: '',
  layout: 'GRID',
  heroTitle: '',
  heroDescription: 'Peças para o dia a dia.',
  logo: null,
  banner: null,
}

const samplePieces: Piece[] = exampleShop.items.map(({ref, name, cents, img})=>({
  id: ref,
  reference: ref,
  name,
  price: (cents / 100).toFixed(2),
  description: null,
  image: img,
  categoryId: null,
  includeDescription: false,
  status: 'ACTIVE',
}))
const sampleContact = { whatsappNumber: '', whatsappGreeting: '', whatsappClosing: '' }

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
      <article className="home-resource-card home-resource-brand">
        <div className="home-resource-copy">
          <h3>Vitrine com a sua marca</h3>
          <p>Use seu logo e suas cores para apresentar os produtos em grade ou lista.</p>
        </div>
        <div className="home-resource-sample home-resource-storefront" role="region" aria-label="Prévia da vitrine">
          <Shopfront mini staticPreview name={exampleShop.name} theme={sampleTheme} pieces={samplePieces}
            categories={[]} contact={sampleContact} contactAction={false}/>
        </div>
      </article>
      <div className="home-resources-grid">
        <article className="home-resource-card" aria-labelledby="resource-order-title">
          <div className="home-resource-copy">
            <h3 id="resource-order-title">Várias peças no mesmo pedido</h3>
            <p>O cliente reúne as peças e envia referências e quantidades em uma mensagem pelo WhatsApp.</p>
          </div>
          <div className="home-resource-sample">
            <div className="home-resource-label"><MessageCircle size={17} aria-hidden="true"/> Prévia do pedido</div>
            <p className="home-resource-message">{sampleMessage}</p>
          </div>
        </article>
        <article className="home-resource-card" aria-labelledby="resource-metrics-title">
          <div className="home-resource-copy">
            <h3 id="resource-metrics-title">Cliques para WhatsApp</h3>
            <p>Veja quantas sessões tiveram clique para continuar o pedido no WhatsApp.</p>
          </div>
          <div className="home-resource-sample">
            <div className="home-resource-label"><BarChart3 size={17} aria-hidden="true"/> Métricas da vitrine</div>
            <p className="home-resource-period">Últimos 7 dias · Dados ilustrativos</p>
            <dl className="home-resource-metric-values">
              <div><dt>Sessões com visita à vitrine</dt><dd>128</dd></div>
              <div><dt>Sessões com clique no WhatsApp</dt><dd>24</dd></div>
            </dl>
            <p className="home-resource-sale-note">O lojista combina o pagamento e confirma a venda com o cliente.</p>
          </div>
        </article>
      </div>
    </div>
  </section>
}
