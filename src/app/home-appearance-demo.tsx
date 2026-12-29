'use client'

import { useId, useRef, useState, type ReactNode } from 'react'
import { fallback, type Piece, type Theme } from '@/lib/catalog'
import { designSchema, starterPalettes } from '@/lib/design'
import { exampleShop } from './example-catalog'
import { useAppearanceMotion } from './home-appearance-motion'
import { usePaletteSwipe } from './home-palette-swipe'
import { Shopfront } from './shopfront'

type Appearance = {
  palette: (typeof starterPalettes)[number]
  alignment: 'left' | 'center'
  size: number
}
const defaults: Appearance = { palette: starterPalettes[0], alignment: 'center', size: 30 }
const titleSizes = [[24,'Pequeno'],[defaults.size,'Médio'],[42,'Grande']] as const

const sampleTheme: Theme = {
  ...fallback,
  design: designSchema.parse({ align: defaults.alignment, nameSize: defaults.size }),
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

export function HomeAppearanceDemo({ title, address }: { title?: ReactNode; address?: ReactNode }) {
  const id = useId()
  const [appearance, setAppearance] = useState(defaults)
  const { palette, alignment, size } = appearance
  const colors = useRef<HTMLFieldSetElement>(null)
  const { stage, controller } = useAppearanceMotion()

  function update(change: Partial<Appearance>, origin?: { x: number; y: number }) {
    const next = { ...appearance, ...change }
    const move = next.alignment !== alignment || next.size !== size
    if (next.palette !== palette) {
      const swatches = colors.current!.querySelectorAll('.home-demo-swatch')
      const rect = swatches[starterPalettes.indexOf(next.palette)]!.getBoundingClientRect()
      controller.current?.prepare(move, origin ?? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
    } else if (move) controller.current?.prepare(true)
    setAppearance(next)
  }

  usePaletteSwipe(stage, palette, (next, origin) => update({ palette: next }, origin))

  return <div className="home-width home-grid home-resource-card">
    <div className="home-resource-copy">
      <div className="home-demo-intro">
        {title}
        <h3>Personalize a vitrine de exemplo</h3>
      </div>
      <div className="home-demo-controls">
        <fieldset ref={colors}>
          <legend>Cores</legend>
          <div className="home-demo-options">
            {starterPalettes.map(option=><label className="home-demo-option" key={option[0]}>
              <input type="radio" name={id+'-palette'} checked={palette[0]===option[0]} onChange={()=>update({ palette: option })}/>
              <span><i className="home-demo-swatch" aria-hidden="true" style={{backgroundColor:option[1].primaryColor}}/>{option[0]}</span>
            </label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Alinhamento</legend>
          <div className="home-demo-options">
            {([['left','Esquerda'],['center','Centro']] as const).map(([value,label])=><label className="home-demo-option" key={value}>
              <input type="radio" name={id+'-alignment'} checked={alignment===value} onChange={()=>update({ alignment: value })}/>
              <span>{label}</span>
            </label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Tamanho do título</legend>
          <div className="home-demo-options">
            {titleSizes.map(([value,label])=><label className="home-demo-option" key={value}>
              <input type="radio" name={id+'-size'} checked={size===value} onChange={()=>update({ size: value })}/>
              <span>{label}</span>
            </label>)}
          </div>
        </fieldset>
        <button type="button" className="home-demo-reset" onClick={()=>update(defaults)}>Restaurar exemplo</button>
      </div>
    </div>
    <div className="home-resource-storefront" role="region" aria-label="Prévia da vitrine">
      {address}
      <div ref={stage} className="home-demo-stage">
        <Shopfront mini staticPreview name={exampleShop.name}
          previewImageSizes="(max-width: 560px) 43vw, 240px"
          theme={{...sampleTheme,...palette[1],design:{...sampleTheme.design,align:alignment,nameSize:size}}}
          pieces={samplePieces} categories={[]} contact={sampleContact}/>
        <div className="home-demo-backdrop" inert aria-hidden="true"/>
        <span className="home-demo-sample" aria-hidden="true"/>
      </div>
      <p className="home-demo-hint">Deslize sobre as fotos para trocar as cores.</p>
      <span className="home-demo-status" role="status">Paleta {palette[0]}</span>
    </div>
  </div>
}
