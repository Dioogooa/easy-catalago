'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Maximize2, Monitor, Smartphone, X } from 'lucide-react'
import { syncDialogInteractivity } from '../dialog-motion'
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

export function AppearancePreview({children, hasSample, disabled, notice}:{
  children: ReactNode; hasSample: boolean; disabled: boolean; notice: ReactNode
}) {
  const [mode,setMode] = useState<PreviewMode>('mobile')
  const [expanded,setExpanded] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const desktopTrigger = useRef<HTMLButtonElement>(null)
  const mobileTrigger = useRef<HTMLButtonElement>(null)
  const origin = useRef<HTMLButtonElement>(null)
  const sampleNotice = hasSample && <small>Peça ilustrativa até você adicionar um produto.</small>

  function expand(trigger: HTMLButtonElement, initialMode = mode) {
    const modal = dialog.current
    if (!modal || modal.open) return
    setMode(initialMode)
    origin.current = trigger
    trigger.focus({preventScroll:true})
    modal.showModal()
    setExpanded(true)
  }

  async function finishClosing(modal: HTMLDialogElement) {
    if (modal.open) return
    if (!origin.current?.getClientRects().length) {
      const visibleTrigger = [desktopTrigger.current, mobileTrigger.current]
        .find(button => button?.getClientRects().length)
      visibleTrigger?.focus({preventScroll:true})
    }
    await Promise.allSettled(modal.getAnimations().map(animation => animation.finished))
    if (!modal.open && getComputedStyle(modal).display === 'none') setExpanded(false)
  }

  return <>
    <section className="sticky appearance-preview">
      <div className="preview-inline">
        <div className="preview-toolbar">
          <h2>Prévia da vitrine</h2>
          <button ref={desktopTrigger} type="button" className="outline preview-button" onClick={event=>expand(event.currentTarget)}>
            <Maximize2 aria-hidden="true"/> Expandir prévia
          </button>
        </div>
        <PreviewModes mode={mode} change={setMode}/>
        {sampleNotice}
        {!expanded && <PreviewFrame mode={mode}>{children}</PreviewFrame>}
      </div>
      {notice}
      <div className="preview-actions">
        <button ref={mobileTrigger} type="button" className="outline preview-button preview-open-mobile"
          onClick={event=>expand(event.currentTarget,'mobile')}>
          Ver prévia
        </button>
        <button form="appearance" className="primary wide" disabled={disabled}>Aplicar aparência</button>
      </div>
    </section>
    <dialog ref={dialog} className="appearance-preview-dialog dialog-motion" aria-labelledby="expanded-preview-title"
      onBeforeToggle={syncDialogInteractivity}
      onClose={event=>void finishClosing(event.currentTarget)}>
      <div className="preview-toolbar">
        <h2 id="expanded-preview-title">Prévia da vitrine</h2>
        <button type="button" className="outline preview-button" onClick={()=>dialog.current?.close()}>
          <X aria-hidden="true"/> Voltar à edição
        </button>
      </div>
      <PreviewModes mode={mode} change={setMode}/>
      {sampleNotice}
      {expanded && <PreviewFrame mode={mode}>{children}</PreviewFrame>}
    </dialog>
  </>
}
