import { BarChart3, MessageCircle } from 'lucide-react'
import { buildWhatsAppMessage } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'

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
        <div className="home-resource-sample home-resource-storefront">
          <picture>
            <source media="(min-width:700px)" srcSet="/vitrine-desktop.webp" width={1263} height={1037}/>
            <img src="/vitrine-celular.webp" width={436} height={870} loading="lazy" decoding="async"
              alt="Captura de uma vitrine com a identidade visual da loja, filtros e produtos em grade."/>
          </picture>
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
