import Image from 'next/image'
import { Link2 } from 'lucide-react'
import { currency } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'

export function HomeCatalogPreview() {
  return <figure className="home-catalog" aria-label={exampleShop.name}>
    <div className="home-catalog-window">
      <div className="home-catalog-address"><Link2 size={14} aria-hidden="true"/>{exampleShop.path}</div>
      <div className="home-catalog-mast">
        <span className="home-catalog-mark" aria-hidden="true">A</span>
        <span>{exampleShop.name}</span>
      </div>
      <ul className="home-catalog-items">
        {exampleShop.items.map((item, index)=><li key={item.ref}>
          <Image src={item.img} alt="" width={520} height={520}
            sizes="(max-width: 360px) 35vw, (max-width: 520px) 38vw, (max-width: 760px) 210px, (max-width: 900px) 18vw, (max-width: 1370px) 19vw, 245px"
            loading="eager" fetchPriority={index === 0 ? 'high' : undefined}/>
          <div><b>{item.name}</b><span>{currency(item.cents / 100)}</span></div>
        </li>)}
      </ul>
    </div>
    <figcaption>Vitrine de exemplo</figcaption>
  </figure>
}
