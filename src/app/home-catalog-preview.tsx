import Image from 'next/image'
import { Link2, MessageCircle } from 'lucide-react'
import { currency, summary } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'

const [product] = exampleShop.items
const orderItem = {
  name: product.name,
  reference: product.ref,
  price: product.cents / 100,
  quantity: 1,
}

export function HomeCatalogPreview() {
  return <figure className="home-catalog" aria-label={exampleShop.name}>
    <div className="home-catalog-window">
      <div className="home-catalog-mast">
        <div>
          <span className="home-catalog-label">Vitrine de exemplo</span>
          <span className="home-catalog-name">{exampleShop.name}</span>
        </div>
        <span className="home-catalog-address"><Link2 size={16} aria-hidden="true"/>{exampleShop.path}</span>
      </div>
      <ul className="home-catalog-items">
        {exampleShop.items.map((item, index) => <li key={item.ref}>
          <Image src={item.img} alt="" width={720} height={720}
            sizes="(max-width: 680px) 42vw, (max-width: 899px) 290px, (max-width: 1367px) 23vw, 318px"
            loading="eager" fetchPriority={index === 0 ? 'high' : undefined}/>
          <div className="home-catalog-details">
            <b>{item.name}</b>
            <span>{currency(item.cents / 100)}</span>
          </div>
          <span className="home-catalog-reference">{item.ref}</span>
        </li>)}
      </ul>
    </div>
    <figcaption className="home-catalog-message">
      <span><MessageCircle size={16} aria-hidden="true"/> Prévia da mensagem</span>
      <span>{orderItem.quantity}× {orderItem.name}</span>
      <strong>{summary([orderItem])}</strong>
    </figcaption>
  </figure>
}
