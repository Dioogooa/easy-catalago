'use client'

import { useId, useState } from 'react'
import { fallback, type Piece, type Theme } from '@/lib/catalog'
import { designSchema, starterPalettes } from '@/lib/design'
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

export function HomeAppearanceDemo() {
  const id = useId()
  const [palette, setPalette] = useState<(typeof starterPalettes)[number]>(starterPalettes[0])

  return <article className="home-resource-card home-resource-brand">
    <div className="home-resource-copy">
      <h3>Vitrine com a sua marca</h3>
      <p>Experimente mudar as cores e o título da vitrine.</p>
      <div className="home-demo-controls">
        <fieldset>
          <legend>Cores</legend>
          <div className="home-demo-options">
            {starterPalettes.map(option=><label className="home-demo-option" key={option[0]}>
              <input type="radio" name={id+'-palette'} checked={palette[0]===option[0]} onChange={()=>setPalette(option)}/>
              <span><i className="home-demo-swatch" aria-hidden="true" style={{backgroundColor:option[1].primaryColor}}/>{option[0]}</span>
            </label>)}
          </div>
        </fieldset>
      </div>
    </div>
    <div className="home-resource-storefront" role="region" aria-label="Prévia da vitrine">
      <Shopfront mini staticPreview name={exampleShop.name} theme={{...sampleTheme,...palette[1]}}
        pieces={samplePieces} categories={[]} contact={sampleContact}/>
    </div>
  </article>
}
