import Image from 'next/image'
import { Sun } from 'lucide-react'
import { currency } from '@/lib/whatsapp'
import { exampleShop } from './example-catalog'

export function HomeCatalogPreview({ showcase = false }: { showcase?: boolean }) {
  return <figure className={showcase ? 'home-catalog home-catalog-showcase' : 'home-catalog'} aria-label={exampleShop.name}>
    <figcaption className="home-catalog-mast">
      <span className="home-catalog-mark" aria-hidden="true">{showcase ? <Sun size={24}/> : 'A'}</span>
      <span>{exampleShop.name}</span>
    </figcaption>
    <ul className="home-catalog-items">
      {exampleShop.items.map(item=><li key={item.ref}>
        <Image src={item.img} alt="" width={180} height={180}/>
        <div><b>{item.name}</b><span>{currency(item.cents/100)}</span></div>
      </li>)}
    </ul>
  </figure>
}
