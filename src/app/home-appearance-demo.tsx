'use client'

import { useId, useState } from 'react'
import { fallback, type Piece, type Theme } from '@/lib/catalog'
import { designSchema, starterPalettes } from '@/lib/design'
import { exampleShop } from './example-catalog'
import { Shopfront } from './shopfront'

const defaultAlignment = 'center'
const defaultSize = 30
const titleSizes = [[24,'Pequeno'],[defaultSize,'Médio'],[42,'Grande']] as const

const sampleTheme: Theme = {
  ...fallback,
  design: designSchema.parse({ align: defaultAlignment, nameSize: defaultSize }),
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
  const [alignment, setAlignment] = useState<'left' | 'center'>(defaultAlignment)
  const [size, setSize] = useState(defaultSize)

  function reset() {
    setPalette(starterPalettes[0])
    setAlignment(defaultAlignment)
    setSize(defaultSize)
  }

  return <article className="home-resource-card home-resource-brand">
    <div className="home-resource-copy">
      <h3>Personalize a vitrine de exemplo</h3>
      <p>Experimente outras cores e ajuste o título. A prévia muda na hora.</p>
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
        <fieldset>
          <legend>Alinhamento</legend>
          <div className="home-demo-options">
            {([['left','Esquerda'],['center','Centro']] as const).map(([value,label])=><label className="home-demo-option" key={value}>
              <input type="radio" name={id+'-alignment'} checked={alignment===value} onChange={()=>setAlignment(value)}/>
              <span>{label}</span>
            </label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Tamanho do título</legend>
          <div className="home-demo-options">
            {titleSizes.map(([value,label])=><label className="home-demo-option" key={value}>
              <input type="radio" name={id+'-size'} checked={size===value} onChange={()=>setSize(value)}/>
              <span>{label}</span>
            </label>)}
          </div>
        </fieldset>
        <button type="button" className="home-demo-reset" onClick={reset}>Restaurar exemplo</button>
      </div>
    </div>
    <div className="home-resource-storefront" role="region" aria-label="Prévia da vitrine">
      <Shopfront mini staticPreview name={exampleShop.name}
        previewImageSizes="(max-width: 550px) 40vw, (max-width: 760px) 250px, (max-width: 1370px) 25vw, 335px"
        theme={{...sampleTheme,...palette[1],design:{...sampleTheme.design,align:alignment,nameSize:size}}}
        pieces={samplePieces} categories={[]} contact={sampleContact}/>
    </div>
  </article>
}
