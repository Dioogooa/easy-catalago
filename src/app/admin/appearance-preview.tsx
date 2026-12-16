'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Maximize2, Monitor, Smartphone, X } from 'lucide-react'
import { AnimatePresence, LazyMotion, domAnimation, useIsPresent, useReducedMotion, type Transition } from 'motion/react'
import * as m from 'motion/react-m'
import './appearance-preview.css'

const previewModes = [
  { id: 'mobile', label: 'Celular', width: 393, Icon: Smartphone },
  { id: 'desktop', label: 'Desktop', width: 1280, Icon: Monitor },
] as const
type PreviewMode = typeof previewModes[number]['id']

function PreviewModes({mode, change}: {mode: PreviewMode; change: (mode: PreviewMode) => void}) {
  return <div className="preview-modes" role="group" aria-label="Modo da prévia">
    {previewModes.map(({id,label,Icon}) => <button type="button" className="outline preview-button"
      key={id} aria-pressed={mode===id} onClick={()=>change(id)}>
      <Icon aria-hidden="true"/>{label}
    </button>)}
  </div>
}

function PreviewFrame({mode, children}: {mode: PreviewMode; children: ReactNode}) {
  const stage = useRef<HTMLDivElement>(null)
  const [size,setSize] = useState({width:0,height:0})
  const width = mode === 'desktop' ? previewModes[1].width : previewModes[0].width
  const scale = Math.min(1, size.width / width)

  useEffect(()=>{
    if (!stage.current) return
    const observer = new ResizeObserver(([entry])=>{
      if (!entry) return
      const {width,height} = entry.contentRect
      setSize(previous=>previous.width===width && previous.height===height ? previous : {width,height})
    })
    observer.observe(stage.current)
    return ()=>observer.disconnect()
  },[])

  return <div ref={stage} className="preview-stage" data-mode={mode} style={{maxWidth:width}}>
    <div className="preview-viewport" tabIndex={0} role="region" aria-label="Vitrine na prévia"
      style={{width,height:scale ? size.height / scale : 0,transform:`scale(${scale})`}}>
      {children}
    </div>
  </div>
}

type PreviewPhase = 'closed' | 'open' | 'closing'

const resting = { y: 0, scale: 1, opacity: 1 }
const exitTransition: Transition = { duration: 0.24, ease: [0.4, 0, 0.8, 1] }
const desktopEntrance: Transition = {
  type: 'spring', visualDuration: 0.34, bounce: 0.13, opacity: { duration: 0.2 },
}
const sheetEntrance: Transition = { duration: 0.36, ease: [0.18, 0.78, 0.22, 1] }
const immediate: Transition = { duration: 0 }

function ExpandedPreview({ sheet, mode, changeMode, close, sampleNotice, children }: {
  sheet: boolean
  mode: PreviewMode
  changeMode: (mode: PreviewMode) => void
  close: () => void
  sampleNotice: ReactNode
  children: ReactNode
}) {
  const closeButton = useRef<HTMLButtonElement>(null)
  const present = useIsPresent()
  const reduced = useReducedMotion()
  const start = sheet ? { y: 84, scale: 1, opacity: 0.72 } : { y: 40, scale: 0.93, opacity: 0.44 }

  useLayoutEffect(() => {
    closeButton.current?.focus({ preventScroll: true })
  }, [])

  return <>
    <m.div
      aria-hidden="true"
      className="appearance-preview-scrim"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reduced ? immediate : { duration: 0.22, ease: 'easeOut' }}
      exit={reduced ? { opacity: 1, transition: immediate } : { opacity: 0, transition: exitTransition }}
    />
    <m.div
      className="appearance-preview-card"
      data-state={present ? 'open' : 'closing'}
      inert={!present}
      initial={reduced ? false : start}
      animate={resting}
      transition={reduced ? immediate : sheet ? sheetEntrance : desktopEntrance}
      exit={reduced
        ? { ...resting, transition: immediate }
        : { ...start, opacity: 0, transition: exitTransition }}
    >
      <div className="preview-toolbar">
        <h2 id="expanded-preview-title">Prévia da vitrine</h2>
        <button ref={closeButton} type="button" className="outline preview-button" onClick={close}>
          <X aria-hidden="true"/> Voltar à edição
        </button>
      </div>
      <PreviewModes mode={mode} change={changeMode}/>
      {sampleNotice}
      <PreviewFrame mode={mode}>{children}</PreviewFrame>
    </m.div>
  </>
}

export function AppearancePreview({children, hasSample, disabled, notice}:{
  children: ReactNode; hasSample: boolean; disabled: boolean; notice: ReactNode
}) {
  const [mode,setMode] = useState<PreviewMode>('mobile')
  const [phase,setPhase] = useState<PreviewPhase>('closed')
  const [sheet,setSheet] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const desktopTrigger = useRef<HTMLButtonElement>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const origin = useRef<HTMLButtonElement>(null)
  const sampleNotice = hasSample && <small>Peça ilustrativa até você adicionar um produto.</small>

  function expand(trigger: HTMLButtonElement, mobile = false) {
    const modal = dialog.current
    if (!modal || modal.open) return
    origin.current = trigger
    trigger.focus({preventScroll:true})
    if (mobile) setMode('mobile')
    setSheet(mobile)
    modal.showModal()
    setPhase('open')
  }

  function close() {
    if (phase === 'open') setPhase('closing')
  }

  function finishClosing() {
    dialog.current?.close()
    setPhase('closed')
    const visibleTrigger = [origin.current, desktopTrigger.current, mobileTrigger.current]
      .find(button => button?.getClientRects().length)
    visibleTrigger?.focus({preventScroll:true})
  }

  return <>
    <section className="sticky appearance-preview">
      <div className="preview-inline">
        <div className="preview-toolbar">
          <h2>Prévia da vitrine</h2>
          <button type="button" className="outline preview-button" ref={desktopTrigger} onClick={event=>expand(event.currentTarget)}>
            <Maximize2 aria-hidden="true"/> Expandir prévia
          </button>
        </div>
        <PreviewModes mode={mode} change={setMode}/>
        {sampleNotice}
        {phase === 'closed' && <PreviewFrame mode={mode}>{children}</PreviewFrame>}
      </div>
      {notice}
      <div className="preview-actions">
        <button type="button" className="outline preview-button preview-open-mobile" ref={mobileTrigger} onClick={event=>expand(event.currentTarget,true)}>
          Ver prévia
        </button>
        <button form="appearance" className="primary wide" disabled={disabled}>Aplicar aparência</button>
      </div>
    </section>
    <dialog ref={dialog} className="appearance-preview-dialog" aria-labelledby="expanded-preview-title"
      onCancel={event=>{ event.preventDefault(); close() }}
      onKeyDown={event=>{ if (phase === 'closing' && event.key === 'Tab') event.preventDefault() }}>
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence onExitComplete={finishClosing}>
          {phase === 'open' && <ExpandedPreview key="preview" sheet={sheet} mode={mode} changeMode={setMode}
            close={close} sampleNotice={sampleNotice}>{children}</ExpandedPreview>}
        </AnimatePresence>
      </LazyMotion>
    </dialog>
  </>
}
