'use client'

import { useActionState, useRef, useState } from 'react'
import { save, type Feedback } from './actions'
import { SettingsFeedback } from './settings-feedback'

export function Editor({ initial, layout, addressLocked }: { initial: string; layout: string; addressLocked: boolean }) {
  const [slug, setSlug] = useState(initial)
  const [choice, choose] = useState(layout)
  const submitting = useRef(false)
  const [state, action, pending] = useActionState(async (previous: Feedback, form: FormData): Promise<Feedback> => {
    try {
      return await save(previous, form)
    } catch {
      return { ok:false, message:'Confira o endereço e a exibição em outra aba antes de tentar novamente.' }
    } finally {
      submitting.current = false
    }
  }, { message: '' })
  const [edited, edit] = useState(false)
  const slugField = useRef<HTMLInputElement>(null)
  const suggestion = edited || pending ? undefined : state.suggestion

  return <form action={action} onChange={() => edit(true)} onSubmit={event=>{
    if (submitting.current) {
      event.preventDefault()
      return
    }
    submitting.current = true
    edit(false)
  }}>
    <div>
      <label htmlFor="slug">Endereço da loja</label>
      <div className="url"><span aria-hidden="true">/</span>
        <input ref={slugField} id="slug" name={addressLocked ? undefined : 'slug'} value={addressLocked ? initial : slug} required maxLength={64} autoCapitalize="none" spellCheck={false}
          onChange={e => setSlug(e.target.value)} aria-invalid={!!suggestion}
          aria-describedby={suggestion ? 'hint address-feedback' : 'hint'} readOnly={pending || addressLocked}/>
      </div>
      <small id="hint">{addressLocked ? 'O endereço foi reservado na primeira publicação.' :
        'O link fica disponível e definitivo na primeira publicação.'}</small>
    </div>
    <fieldset disabled={pending}>
      <legend>Exibição dos produtos</legend>
      <div className="pair">
        {['GRID','LIST'].map(option => <label className="option" key={option}>
          <span className={'sample '+option} aria-hidden="true">
            {Array.from({length: option === 'GRID' ? 3 : 2}, (_, i) => <i key={i}/>)}
          </span>
          <input type="radio" name="layout" value={option} checked={choice === option} onChange={() => choose(option)}/>
          {option === 'GRID' ? 'Grade' : 'Lista'}
        </label>)}
      </div>
    </fieldset>
    <button disabled={pending} className="primary">{pending ? 'Salvando…' : 'Salvar alterações'}</button>
    <SettingsFeedback id="address-feedback" busy={pending} result={edited ? undefined : state}>
      {suggestion && <button type="button" className="text-button" onClick={() => {
        setSlug(suggestion); edit(true); slugField.current?.focus()
      }}>Usar /{suggestion}</button>}
    </SettingsFeedback>
  </form>
}
