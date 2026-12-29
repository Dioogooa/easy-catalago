import Image from 'next/image'
import { buildWhatsAppMessage, itemLabel } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'
import styles from './home-publish-steps.module.css'

const piece = { reference: 'P1003', price: null, quantity: 1 }
const message = buildWhatsAppMessage({ phoneNumber: '', items: [piece] })

export function HomePublishSteps() {
  return <section id="como-funciona" className={styles.section} aria-labelledby="home-steps-title">
    <div className="home-width home-grid">
      <figure className={styles.photo}>
        <div className={styles.frame}>
          <div className={styles.crop}>
            <Image src="/atelie-costura.webp" alt="Detalhe da costura de uma peça de linho terracota"
              fill sizes="(max-width: 767px) 92vw, (max-width: 1023px) 38vw, (max-width: 1336px) 41vw, 504px"/>
          </div>
          <figcaption>{itemLabel(piece)}</figcaption>
        </div>
      </figure>
      <div className={styles.content}>
        <div className={styles.intro}>
          <p className="home-kicker">Como funciona</p>
          <h2 id="home-steps-title" tabIndex={-1}>Para cadastrar uma peça, <em>basta uma foto.</em></h2>
        </div>
        <div className={styles.example}>
          <p>Você pode preencher o nome e o preço depois. Seu cliente identifica a peça pela referência no pedido.</p>
          <blockquote>{message}</blockquote>
        </div>
        <ol className={styles.steps} role="list">
          <li>
            <h3>Crie sua conta e sua loja</h3>
            <p>A loja começa em rascunho. Confirme seu e-mail.</p>
          </li>
          <li>
            <h3>Prepare a vitrine</h3>
            <p>Configure o WhatsApp com DDI e DDD. Mantenha pelo menos um produto ativo com foto.</p>
          </li>
          <li>
            <h3>Publique e compartilhe</h3>
            <p>Confira o endereço e envie o link aos clientes. Seu teste de 30 dias começa na primeira publicação.</p>
            <strong>{exampleShop.path}</strong>
          </li>
        </ol>
      </div>
    </div>
  </section>
}
