import Image from 'next/image'
import { exampleShop } from './example-catalog'
import styles from './home-opening.module.css'

export function HomePhotos() {
  const [shirt, bag] = exampleShop.items
  return <figure className={styles.photos} aria-label={exampleShop.name}>
    {[shirt, bag].map(item => (
      <div key={item.ref} className={item === shirt ? styles.shirt : styles.bag}>
        <div className={styles.print}>
          <Image src={item.img} alt={item.name} width={720} height={720}
            sizes="(max-width: 767px) min(61vw, 33svh), min(34vw, 44svh)"
            loading="eager" fetchPriority={item === shirt ? 'high' : 'auto'}/>
          {item === shirt && <span className={styles.tag}>#{item.ref}</span>}
        </div>
      </div>
    ))}
  </figure>
}
