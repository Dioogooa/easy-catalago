'use client'

import { useState, useTransition, useEffect } from 'react'
import { Check, Copy, ExternalLink, ImagePlus } from 'lucide-react'
import Image from 'next/image'
import { publish, type Result } from './manage'

export function useTask() {
  const [busy,start] = useTransition()
  const [result,set] = useState<Result>()
  function run(job:()=>Promise<Result>,success?:(r:Result)=>void) {
    set(undefined)
    start(async()=>{
      try {
        const response = await job()
        set(response)
        if (response.ok) success?.(response)
      } catch {
        set({ok:false,message:'Confira a conexão e tente novamente.'})
      }
    })
  }
  const notice = <div role="status" className={result?.ok?'saved':'error'}>{busy?'Aguarde…':result?.message}</div>
  return {run,busy,notice}
}

export function Publication({slug,live,ready,suspended}:{slug:string;live:boolean;ready:boolean;suspended:boolean}) {
  const {busy,run,notice} = useTask()
  const [copied,set] = useState('')
  useEffect(()=>{
    if (!copied) return
    const timer = setTimeout(()=>set(''),3500)
    return ()=>clearTimeout(timer)
  },[copied])
  return <div className="publication">
    {live && <div className="bar">
      <a className="primary" href={'/'+slug} target="_blank" rel="noreferrer">Abrir vitrine <ExternalLink/></a>
      <button className="outline" onClick={async()=>{
        try { await navigator.clipboard.writeText(location.origin+'/'+slug); set('Copiado') }
        catch { set('Copie o endereço na vitrine') }
      }}><span key={copied} aria-live="polite">{copied==='Copiado'?<Check/>:<Copy/>} {copied||'Copiar link'}</span></button>
    </div>}
    {suspended ? <p>Publicação suspensa.</p> :
      <button className={live?'text-button':'primary'} disabled={busy||(!ready&&!live)}
        onClick={()=>run(()=>publish(!live,slug))}>{live?'Pausar vitrine':'Publicar vitrine'}</button>}
    {notice}
  </div>
}

export function uploadData(form:HTMLFormElement) {
  const data = new FormData(form)
  for (const field of form.querySelectorAll<HTMLInputElement>('input[type=file]')) {
    if (!field.files?.length) data.delete(field.name)
  }
  return data
}

export function Upload({name,label,url,update,optional=false}:{
  name:string;label:string;url:string|null;update:(url:string|null)=>void;optional?:boolean
}) {
  const [error,set] = useState('')
  useEffect(()=>()=>{ if(url?.startsWith('blob:')) URL.revokeObjectURL(url) },[url])
  return <div>
    <label htmlFor={name}>{label}</label>
    <div className="upload">
      {url?<Image src={url} unoptimized alt="" width={76} height={76}/>:<ImagePlus/>}
      <div><span className="file-button">{url?"Trocar imagem":"Escolher imagem"}<input type="file" name={name} id={name} required={!optional&&!url} accept="image/jpeg,image/png,image/webp"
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
    {error&&<small role="alert" className="error">{error}</small>}
  </div>
}
