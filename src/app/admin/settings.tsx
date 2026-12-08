'use client'

import { useRef, useState } from 'react'
import { ExternalLink, Check, ChevronDown, LayoutGrid, List, Star, X } from 'lucide-react'
import { Shopfront } from '../shopfront'
import { contrast, fallback, palette, type Theme, type Piece, type Category, type Contact } from '@/lib/catalog'
import { favoritePaletteLimit, heroNameSize, paletteKey, type Palette } from '@/lib/design'
import { orderItem, preview } from '@/lib/whatsapp'
import { Upload, uploadData, useTask } from './controls'
import { appearance, contact, testContact, updateFavoritePalette } from './manage'

const sample:Piece = {id:'demo',categoryId:null,name:'Peça de exemplo',reference:'P1001',
  description:null,includeDescription:false,price:null,status:'ACTIVE',image:'/demo.svg'}
const presets = [
  ['Maré',fallback],['Cacau',{primaryColor:'#743d36',backgroundColor:'#fff4eb',textColor:'#382b29'}],
  ['Noite',{primaryColor:'#f8b598',backgroundColor:'#1d2930',textColor:'#ffffff'}],
  ['Minimalista e clean',{primaryColor:'#353b41',backgroundColor:'#f5f6f7',textColor:'#15171a'}],
  ['Luxo e sofisticação',{primaryColor:'#7f5a20',backgroundColor:'#fbf4e5',textColor:'#161413'}],
  ['Terrosa e orgânica',{primaryColor:'#465437',backgroundColor:'#f5e7d5',textColor:'#5b362b'}],
  ['Energia e apetite',{primaryColor:'#a9271e',backgroundColor:'#fff8e7',textColor:'#592914'}],
  ['Confiança e tecnologia',{primaryColor:'#234a9e',backgroundColor:'#edf5ff',textColor:'#192a43'}],
  ['Fresca e bem-estar',{primaryColor:'#296451',backgroundColor:'#f1f7ef',textColor:'#30483e'}],
  ['Jovem e vibrante',{primaryColor:'#6c248d',backgroundColor:'#fff0f7',textColor:'#352039'}],
  ['Pastel e acolhedora',{primaryColor:'#624779',backgroundColor:'#fff0ed',textColor:'#3d354f'}],
  ['Urbana / streetwear',{primaryColor:'#f4cf3a',backgroundColor:'#22252a',textColor:'#f9fafb'}],
  ['Retrô / vintage',{primaryColor:'#765323',backgroundColor:'#f7e9c9',textColor:'#542c3b'}],
] as const
const layouts = [['GRID','Grade',LayoutGrid],['LIST','Lista',List]] as const
const logoSizes = [['small','Pequena'],['medium','Média'],['large','Grande']] as const
const surfaceLabel = {clear:'fundo transparente',filled:'cor de destaque'}

function ChoiceButtons<Value extends string>({name,label,value,choices,onChange,surface}:{
  name:string;label:string;value:Value;choices:readonly (readonly [Value,string])[];onChange:(value:Value)=>void
  surface?:{fill:string;ink:string}
}) {
  const style = surface ? {'--surface-fill':surface.fill,'--surface-ink':surface.ink} as React.CSSProperties : undefined
  return <fieldset>
    <legend>{label}</legend>
    <div className="header-choices" style={style}>
      {choices.map(([option,text])=><label className="option header-choice" data-surface={surface ? option : undefined} key={option}>
        <input type="radio" name={name} value={option} checked={value===option} onChange={()=>onChange(option)}/>
        {text}
        {surface && <Check aria-hidden="true"/>}
      </label>)}
    </div>
  </fieldset>
}

function AppearanceSection({title, summary, children, open}:{
  title:string;summary:string;children:React.ReactNode;open?:boolean
}) {
  return <details className="appearance-section" open={open}>
    <summary>
      <span><strong>{title}</strong><small>{summary}</small></span>
      <ChevronDown aria-hidden="true"/>
    </summary>
    <div className="appearance-fields">{children}</div>
  </details>
}

function PaletteSamples({colors}:{colors:Palette}) {
  return <span className="palette-samples" aria-hidden="true">
    {(['primaryColor','backgroundColor','textColor'] as const).map(key=>
      <i key={key} style={{background:colors[key]}}/>)}
  </span>
}

export function Appearance({initial,bannerImage,showHero,name,pieces,categories,info,favorites}:{
  initial:Theme;bannerImage:string|null;showHero:boolean;name:string;pieces:Piece[];categories:Category[];info:Contact
  favorites:Palette[]
}) {
  const [theme,set] = useState(initial)
  const [image,setImage] = useState(bannerImage)
  const [imageEnabled,setImageEnabled] = useState(showHero)
  const customColors = useRef<HTMLDetailsElement>(null)
  const {run,busy,notice} = useTask()
  const {run:saveFavorite,busy:favoritesBusy,notice:favoriteNotice} = useTask()
  const valid = palette.safeParse(theme).success
  const currentPalette = {primaryColor:theme.primaryColor,backgroundColor:theme.backgroundColor,textColor:theme.textColor}
  const currentKey = paletteKey(currentPalette)
  const isFavorite = favorites.some(colors => paletteKey(colors) === currentKey)
  const favoritesFull = favorites.length >= favoritePaletteLimit
  const banner = imageEnabled ? image : null
  const hasHeroTitle = Boolean(banner && theme.heroTitle.trim())
  const nameSize = heroNameSize(theme.design,hasHeroTitle)
  const activePalette = presets.find(([,colors]) =>
    colors.primaryColor === theme.primaryColor && colors.backgroundColor === theme.backgroundColor &&
    colors.textColor === theme.textColor)?.[0]
  const layoutSummary = theme.layout === 'LIST' ? 'Lista' : 'Grade'
  const surfaceSummary = `Cards com ${surfaceLabel[theme.design.cards]} · Filtros com ${surfaceLabel[theme.design.filters]}`
  const surface = {
    fill:theme.primaryColor,
    ink:valid ? theme.backgroundColor : contrast(theme.primaryColor,'#ffffff') >= 4.5 ? '#ffffff' : '#000000',
  }
  return <main><h1>Aparência</h1><p>Confira a vitrine no celular antes de aplicar.</p>
    <div className="split">
      <section><form id="appearance" onInvalidCapture={e=>{
        if (e.target instanceof HTMLElement) {
          for (let section = e.target.closest('details'); section; section = section.parentElement?.closest('details') ?? null) {
            section.open = true
          }
        }
      }} onSubmit={e=>{
        e.preventDefault()
        const data = uploadData(e.currentTarget)
        run(()=>appearance(data))
      }}>
        <AppearanceSection title="Cores da vitrine" summary={activePalette ? 'Paleta ' + activePalette : 'Cores personalizadas'} open>
          <details className="appearance-subsection" ref={customColors} open>
            <summary>Personalizar cores <ChevronDown aria-hidden="true"/></summary>
            <div className="bar colors">
              {([['primaryColor','Destaque'],['backgroundColor','Fundo'],['textColor','Texto']] as const).map(([key,label])=>
                <label key={key}>{label}<input name={key} type="color" value={theme[key]} onChange={e=>set({...theme,[key]:e.target.value})}/></label>)}
            </div>
            <div className="favorite-palettes">
              <div className="favorite-heading"><strong>Paletas favoritas</strong><small>{favorites.length} de {favoritePaletteLimit}</small></div>
              {favorites.length > 0 && <ul className="favorite-list">
                {favorites.map(colors=>{
                  const key = paletteKey(colors)
                  return <li key={key}>
                    <button type="button" className="outline favorite-use" aria-label={'Usar paleta favorita ' + key}
                      aria-pressed={key === currentKey} onClick={()=>set({...theme,...colors})}>
                      <PaletteSamples colors={colors}/>
                      <span>{key.toUpperCase()}</span>
                    </button>
                    <button type="button" className="outline favorite-remove" aria-label={'Remover paleta favorita ' + key}
                      disabled={favoritesBusy} onClick={()=>saveFavorite(()=>updateFavoritePalette(colors,false))}>
                      <X aria-hidden="true"/>
                    </button>
                  </li>
                })}
              </ul>}
              <button type="button" className="outline favorite-save" disabled={!valid || favoritesBusy || favoritesFull || isFavorite}
                onClick={()=>saveFavorite(()=>updateFavoritePalette(currentPalette,true))}>
                <Star aria-hidden="true" fill={isFavorite?'currentColor':'none'}/>
                {isFavorite?'Paleta favoritada':favoritesFull?'Limite de 3 favoritas':'Favoritar cores atuais'}
              </button>
              {favoriteNotice}
            </div>
          </details>
          <details className="appearance-subsection">
            <summary>Paletas prontas <ChevronDown aria-hidden="true"/></summary>
            <div className="appearance-palettes">
              {presets.map(([label,colors])=><button type="button" className="outline appearance-choice" key={label}
                aria-pressed={activePalette === label} onClick={()=>set({...theme,...colors})}>
                <PaletteSamples colors={colors}/>
                <span>{label}</span>
                <Check className="palette-check" aria-hidden="true"/>
              </button>)}
            </div>
            <button type="button" className="outline palette-edit" disabled={!activePalette}
              onClick={e=>{
                const editor = customColors.current
                if (!editor) return
                editor.open = true
                editor.querySelector<HTMLInputElement>('[name="primaryColor"]')?.focus()
                const paletteList = e.currentTarget.closest('details')
                if (paletteList) paletteList.open = false
              }}>Personalizar paleta</button>
          </details>
        </AppearanceSection>
        {!valid&&<p role="alert" className="error">Aumente o contraste do texto e do destaque com o fundo ou escolha uma paleta.</p>}
        <AppearanceSection title="Topo da vitrine" summary={(theme.logo ? 'Com logo' : 'Sem logo') + (banner ? ' · Banner com imagem' : ' · Banner de cor sólida')}>
          <AppearanceSection title="Logo" summary={(theme.logo ? 'Com imagem' : 'Inicial da loja') +
            ' · ' + (theme.design.logoAlign === 'center' ? 'Centro' : 'Esquerda') +
            ' · ' + logoSizes.find(([size])=>size===theme.design.logoSize)?.[1]}>
            <Upload optional name="logo" label="Logo" url={theme.logo} update={logo=>set({...theme,logo})}/>
            <ChoiceButtons name="logoAlign" label="Posição da logo" value={theme.design.logoAlign}
              choices={[['left','Esquerda'],['center','Centro']]}
              onChange={logoAlign=>set({...theme,design:{...theme.design,logoAlign}})}/>
            <ChoiceButtons name="logoSize" label="Tamanho da logo" value={theme.design.logoSize}
              choices={logoSizes} onChange={logoSize=>set({...theme,design:{...theme.design,logoSize}})}/>
          </AppearanceSection>
          <AppearanceSection title="Banner" summary={banner ? 'Com imagem' : imageEnabled ? 'Cor sólida · Sem arquivo' : 'Cor sólida'}>
            <div className="hero-settings">
              <label className="hero-switch">
                <input type="checkbox" role="switch" checked={imageEnabled} onChange={e=>setImageEnabled(e.target.checked)}/>
                Usar imagem no banner
              </label>
              <input type="hidden" name="showHero" value={String(imageEnabled)}/>
              <fieldset hidden={!imageEnabled} disabled={!imageEnabled}>
                <Upload optional name="banner" label="Imagem do banner" url={image} update={setImage}/>
              </fieldset>
              <div hidden={!!banner} className="hero-color">
                <label>Cor de fundo do banner<input type="color" name="heroBackground" disabled={!!banner && !theme.design.heroBackground}
                  value={theme.design.heroBackground ?? theme.primaryColor}
                  onChange={e=>set({...theme,design:{...theme.design,heroBackground:e.target.value}})}/></label>
              </div>
            </div>
          </AppearanceSection>
          <AppearanceSection title="Textos" summary={(banner && theme.heroTitle) || name}>
            <div hidden={!banner}>
              <label>Título da vitrine<input name="heroTitle" maxLength={120} value={theme.heroTitle} placeholder={name}
                onChange={e=>set({...theme,heroTitle:e.target.value})}/></label>
            </div>
            <div hidden={!!banner}><strong>{name}</strong><p>Nome exibido no banner sem imagem.</p></div>
            <label>Apresentação<textarea name="heroDescription" maxLength={600} value={theme.heroDescription}
              onChange={e=>set({...theme,heroDescription:e.target.value})}/></label>
            <details className="appearance-subsection">
              <summary>Ajustes de texto <ChevronDown aria-hidden="true"/></summary>
              <div className="fields">
                <ChoiceButtons name="align" label="Alinhamento do título e da apresentação" value={theme.design.align}
                  choices={[['left','Esquerda'],['center','Centro'],['right','Direita']]}
                  onChange={align=>set({...theme,design:{...theme.design,align}})}/>
                {!banner && <small>O banner sem imagem centraliza o texto.</small>}
                <label>Nome da loja · {nameSize} px<input type="range" name={theme.design.nameSize === undefined ? undefined : 'nameSize'}
                  min={14} max={52} value={nameSize}
                  onChange={e=>set({...theme,design:{...theme.design,nameSize:Number(e.target.value)}})}/></label>
                {([['titleSize','Título',20,52],['bodySize','Apresentação',14,24]] as const).map(([key,label,min,max]) =>
                  <div key={key} hidden={key==='titleSize' && !hasHeroTitle}>
                    <label>{label} · {theme.design[key]} px<input type="range" name={key} min={min} max={max}
                      value={theme.design[key]} onChange={e=>set({...theme,design:{...theme.design,[key]:Number(e.target.value)}})}/></label>
                  </div>)}
              </div>
            </details>
          </AppearanceSection>
        </AppearanceSection>
        <AppearanceSection title="Produtos e filtros" summary={layoutSummary + ' · ' + surfaceSummary}>
          <fieldset><legend>Exibição dos produtos</legend>
            <div className="appearance-layouts">
              {layouts.map(([value,label,Icon])=><label className="option appearance-layout" key={value}>
                <Icon aria-hidden="true"/>
                <span><input type="radio" name="layout" value={value} checked={theme.layout===value}
                  onChange={()=>set({...theme,layout:value})}/>{label}</span>
              </label>)}
            </div>
          </fieldset>
          {([['cards','Fundo dos cards'],['filters','Fundo dos filtros']] as const).map(([key,label]) =>
            <ChoiceButtons key={key} name={key} label={label} value={theme.design[key]} surface={surface}
              choices={[['clear','Transparente'],['filled','Cor de destaque']]}
              onChange={value=>set({...theme,design:{...theme.design,[key]:value}})}/>)}
        </AppearanceSection>
      </form></section>
      <section className="sticky"><h2>Prévia no celular</h2>
        {!pieces.length&&<small>Peça ilustrativa até você adicionar um produto.</small>}
        <div className="device">
          <Shopfront mini name={name} theme={{...theme,banner}} pieces={pieces.length?pieces:[sample]} contact={info}
            categories={categories.filter(c=>pieces.some(p=>p.categoryId===c.id))}/>
        </div>
        {notice}
        <button form="appearance" className="primary wide" disabled={busy||!valid}>Aplicar aparência</button>
      </section>
    </div>
  </main>
}

export function WhatsApp({initial,piece,connected}:{initial:Contact;piece?:Piece;connected:boolean}) {
  const [info,set] = useState(initial)
  const {busy,run,notice} = useTask()
  const changed = Object.entries(info).some(([key,value])=>initial[key as keyof Contact]!==value)
  return <main><h1>WhatsApp</h1>
    <p>Escolha o número que recebe os pedidos e personalize a mensagem.</p>
    <div className="split">
      <section><form onSubmit={e=>{
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        run(()=>contact(data),()=>set({whatsappNumber:info.whatsappNumber.replace(/\D/g,''),
          whatsappGreeting:info.whatsappGreeting.trim(),whatsappClosing:info.whatsappClosing.trim()}))
      }}>
        <label>Número com DDI e DDD<input type="tel" name="whatsappNumber" value={info.whatsappNumber} required
          placeholder="+55 (11) 99999-9999" onChange={e=>set({...info,whatsappNumber:e.target.value})}/></label>
        {([['whatsappGreeting','Saudação'],['whatsappClosing','Encerramento']] as const).map(([key,label])=>
          <label key={key}>{label}<textarea name={key} value={info[key]} maxLength={600}
            onChange={e=>set({...info,[key]:e.target.value})}/></label>)}
        {notice}<button disabled={busy} className="primary">Salvar WhatsApp</button>
      </form></section>
      <section><h2>Prévia da mensagem</h2><div className="bubble">{preview(info,orderItem(piece??sample))}</div>
        <button className="outline" disabled={busy||changed||!connected} onClick={()=>run(async()=>{
          const response = await testContact(initial.whatsappNumber)
          if (response.url) location.assign(response.url)
          return response
        })}>
          Testar número <ExternalLink/></button>
        <small>Salve para abrir uma conversa de teste. Você decide se envia a mensagem.</small>
      </section>
    </div>
  </main>
}
