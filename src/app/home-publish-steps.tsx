import Image from 'next/image'
import { Check, Link2, MessageCircle } from 'lucide-react'
import { exampleShop } from './example-catalog'

export function HomePublishSteps() {
  const [product] = exampleShop.items

  return <section id="como-funciona" className="home-section" aria-labelledby="home-steps-title">
    <div className="home-width">
      <div className="home-steps-intro">
        <div>
          <p className="home-kicker">Como funciona</p>
          <h2 id="home-steps-title" tabIndex={-1}>Do cadastro <em>ao primeiro link.</em></h2>
        </div>
        <p className="home-steps-note">Você cria a loja. Seu cliente só precisa do link para escolher os produtos e montar o pedido.</p>
      </div>
      <ol className="home-steps" role="list">
        <li>
          <div className="home-step-number" aria-hidden="true">01</div>
          <div className="home-step-copy">
            <h3>Crie sua loja</h3>
            <p>Faça o cadastro e confirme seu e-mail. Sua loja começa como rascunho.</p>
          </div>
          <div className="home-step-stage home-step-draft">
            <div className="home-step-sample">
              <div className="home-step-store">
                <span className="home-step-monogram" aria-hidden="true">A</span>
                <b>{exampleShop.name}</b>
                <span className="home-step-status">Rascunho</span>
              </div>
              <div className="home-step-detail"><Check size={15} aria-hidden="true"/> E-mail confirmado</div>
            </div>
          </div>
        </li>
        <li>
          <div className="home-step-number" aria-hidden="true">02</div>
          <div className="home-step-copy">
            <h3>Configure o WhatsApp e adicione um produto</h3>
            <p>Informe o número que recebe os pedidos. Para cadastrar a primeira peça, basta uma foto.</p>
          </div>
          <div className="home-step-stage home-step-setup">
            <Image className="home-fabric" src={product.img} alt="" fill
              sizes="(max-width: 760px) 150vw, (max-width: 1240px) 52vw, 640px"/>
            <div className="home-step-sample">
              <div className="home-step-store">
                <Image src={product.img} alt="" width={40} height={40}/>
                <div><b>{product.name}</b><small>Primeiro produto</small></div>
              </div>
              <div className="home-step-detail"><MessageCircle size={15} aria-hidden="true"/> WhatsApp configurado</div>
            </div>
          </div>
        </li>
        <li>
          <div className="home-step-number" aria-hidden="true">03</div>
          <div className="home-step-copy">
            <h3>Publique e compartilhe seu link</h3>
            <p>Com a vitrine no ar, coloque o link na bio do Instagram ou no Status do WhatsApp.</p>
          </div>
          <div className="home-step-stage home-step-share">
            <div className="home-step-sample">
              <div className="home-step-store">
                <span className="home-step-monogram" aria-hidden="true">A</span>
                <div><b>{exampleShop.name}</b><small>Vitrine publicada</small></div>
              </div>
              <div className="home-step-detail"><Link2 size={15} aria-hidden="true"/> <span>{exampleShop.path}</span></div>
            </div>
          </div>
        </li>
      </ol>
    </div>
  </section>
}
