import Image from 'next/image'
import { currency } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'

export function HomeCatalogPreview() {
  return <figure className="home-catalog" aria-labelledby="home-catalog-name">
    <figcaption className="home-catalog-mast">
      <span className="home-catalog-mark" aria-hidden="true">A</span>
      <span id="home-catalog-name">{exampleShop.name}</span>
    </figcaption>
    <ul className="home-catalog-items">
      {exampleShop.items.map(item=><li key={item.ref}>
        <Image src={item.img} alt="" width={180} height={180}/>
        <div><b>{item.name}</b><span>{currency(item.cents/100)}</span></div>
      </li>)}
    </ul>
  </figure>
}
