'use client'

import { useState, useTransition, useEffect, useRef } from 'react'
import { Check, Copy, ExternalLink, ImagePlus } from 'lucide-react'
import Image from 'next/image'
import { publish, type Result, type SettingsResult } from './manage'
import { SettingsFeedback, verifySavedSettings } from './settings-feedback'

export function useTask<Response extends Result = Result>(transportFailure = 'Confira a conexão e tente novamente.') {
  const [busy,start] = useTransition()
  const [result,set] = useState<Response | Result>()
  const running = useRef(false)
  function run(job:()=>Promise<Response>,success?:(r:Response)=>void) {
    if (running.current) return
    running.current = true
    set(undefined)
    start(async()=>{
      try {
        const response = await job()
        set(response)
        if (response.ok) success?.(response)
      } catch {
        set({ok:false,message:transportFailure})
      } finally {
        running.current = false
      }
    })
  }
  const tone = busy || !result || result.informative ? undefined : result.ok ? 'saved' : 'error'
  const notice = <div role="status" className={tone}>
    {busy ? 'Aguarde…' : result?.message}
    {!busy && result?.refreshNeeded && ' Atualize a página para conferir a lista.'}
  </div>
  return {run,busy,notice,result,clearNotice:()=>set(undefined)}
}

export function Publication({slug,live,ready,publishedBefore,suspended,expired}:{
  slug:string; live:boolean; ready:boolean; publishedBefore:boolean; suspended:boolean; expired:boolean
}) {
  const {busy,run,result} = useTask<SettingsResult>(verifySavedSettings)
  const [copied,set] = useState('')
  const [copyAddress,setCopyAddress] = useState('')
  const [expectedLive,setExpectedLive] = useState<boolean>()
  const controls = useRef<HTMLDivElement>(null)
  const openLink = useRef<HTMLAnchorElement>(null)
  const action = useRef<HTMLButtonElement>(null)
  const refreshButton = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)
  const copyField = useRef<HTMLInputElement>(null)
  const focusCopyField = useRef(false)
  const awaitingRefresh = expectedLive !== undefined && expectedLive !== live && !suspended && !expired
  if (expectedLive !== undefined && !awaitingRefresh) setExpectedLive(undefined)

  useEffect(()=>{
    if (copied !== 'Link copiado') return
    const timer = setTimeout(()=>set(''),3500)
    return ()=>clearTimeout(timer)
  },[copied])

  useEffect(()=>{
    if (!copyAddress || !focusCopyField.current) return
    focusCopyField.current = false
    copyField.current?.focus()
  },[copyAddress])

  useEffect(()=>{
    if (busy || !restoreFocus.current) return
    if (awaitingRefresh) {
      refreshButton.current?.focus()
      return
    }
    restoreFocus.current = false
    if (live) openLink.current?.focus()
    else if (action.current && !action.current.disabled) action.current.focus()
    else controls.current?.focus()
  },[awaitingRefresh,busy,live])

  return <div ref={controls} tabIndex={-1} className="publication">
    {live && !awaitingRefresh && <div className="bar">
      <a ref={openLink} className="primary" href={'/'+slug} target="_blank" rel="noreferrer">
        Ver catálogo <ExternalLink aria-hidden="true"/>
      </a>
      <button type="button" className="outline" onClick={async()=>{
        const url = new URL('/'+slug,location.origin).href
        try {
          await navigator.clipboard.writeText(url)
          setCopyAddress('')
          set('Link copiado')
        } catch {
          focusCopyField.current = true
          setCopyAddress(url)
          set('Copie o endereço abaixo')
          if (copyField.current) {
            focusCopyField.current = false
            copyField.current.focus()
          }
        }
      }}><Copy aria-hidden="true"/> Copiar link</button>
    </div>}
    {live && <div role="status" className="publication-copy-status">
      {copied === 'Link copiado' && <Check aria-hidden="true"/>} {copied}
    </div>}
    {live && copyAddress && <label className="publication-copy-address">
      Endereço completo da vitrine
      <input ref={copyField} readOnly value={copyAddress} onFocus={event=>event.currentTarget.select()}/>
    </label>}
    {suspended ? <p>Publicação suspensa.</p> : expired ? <p>Confirme a assinatura para voltar ao ar.</p> : !awaitingRefresh &&
      <button ref={action} type="button" className={live?'text-button pause-publication':'primary'}
        disabled={busy||(!ready&&!live)}
        onClick={()=>{set('');setCopyAddress('');run(()=>publish(!live,slug),()=>{
          setExpectedLive(!live)
          restoreFocus.current = true
        })}}>
        {busy ? live?'Pausando vitrine…':'Publicando vitrine…' : live?'Pausar vitrine':publishedBefore?'Republicar vitrine':'Publicar vitrine'}
      </button>}
    <SettingsFeedback busy={busy} result={result && {...result,refreshNeeded:awaitingRefresh}} refreshButton={refreshButton}/>
  </div>
}

export function uploadData(form:HTMLFormElement) {
  const data = new FormData(form)
  for (const field of form.querySelectorAll<HTMLInputElement>('input[type=file]')) {
    if (!field.files?.length) data.delete(field.name)
  }
  return data
}

export function Upload({name,label,url,update,optional=false,serverError}:{
  name:string;label:string;url:string|null;update:(url:string|null)=>void;optional?:boolean;serverError?:string
}) {
  const [error,set] = useState('')
  useEffect(()=>()=>{ if(url?.startsWith('blob:')) URL.revokeObjectURL(url) },[url])
  return <div>
    <label htmlFor={name}>{label}</label>
    <div className="upload">
      {url?<Image src={url} unoptimized alt="" width={76} height={76}/>:<ImagePlus/>}
      <div><span className="file-button">{url?"Trocar imagem":"Escolher imagem"}<input type="file" name={name} id={name} required={!optional&&!url} accept="image/jpeg,image/png,image/webp"
        aria-invalid={!!(error || serverError)} aria-describedby={error || serverError ? name+'-error' : undefined}
        onChange={e=>{
          const file = e.target.files?.[0]
          if (!file) return
          const invalid = file.size>5*1024*1024 || !['image/jpeg','image/png','image/webp'].includes(file.type)
          const message = invalid?'Escolha JPG, PNG ou WebP de até 5 MB.':''
          set(message)
          e.target.setCustomValidity(message)
          if (!invalid) update(URL.createObjectURL(file))
        }}/></span><small>JPG, PNG ou WebP · até 5 MB</small></div>
    </div>
    {optional && (url||error) && <button type="button" className="text-button" onClick={e=>{
      const input = e.currentTarget.parentElement!.querySelector('input')!
      input.value='';input.setCustomValidity('');set('');update(null)
    }}>Remover {label.toLowerCase()}</button>}
    {optional&&!url && <input type="hidden" name={'remove-'+name}/>}
    {(error || serverError) && <small id={name+'-error'} role={error ? 'alert' : undefined} className="error">
      {error || serverError}
    </small>}
  </div>
}
