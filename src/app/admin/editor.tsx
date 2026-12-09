'use client'

import { useActionState, useState } from 'react'
import { save } from './actions'

export function Editor({ initial, layout, addressLocked }: { initial: string; layout: string; addressLocked: boolean }) {
  const [slug, setSlug] = useState(initial)
  const [choice, choose] = useState(layout)
  const [state, action, pending] = useActionState(save, { message: '' })
  const [edited, edit] = useState(false)

  return <form action={action} onChange={() => edit(true)} onSubmit={() => edit(false)}>
    <div>
      <label htmlFor="slug">Endereço da loja</label>
      <div className="url"><span aria-hidden="true">/</span>
        <input id="slug" name={addressLocked ? undefined : 'slug'} value={addressLocked ? initial : slug} required maxLength={64} autoCapitalize="none" spellCheck={false}
          onChange={e => setSlug(e.target.value)} aria-describedby="hint" readOnly={pending || addressLocked}/>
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
    {!edited && !pending && state.message && <div role="status" className={state.ok ? 'saved' : 'error'}>
      {state.message} {state.suggestion && <button type="button" className="text-button" onClick={() => {
        setSlug(state.suggestion!); edit(true); document.getElementById('slug')?.focus()
      }}>Usar /{state.suggestion}</button>}
    </div>}
    <button disabled={pending} className="primary">{pending ? 'Salvando…' : 'Salvar alterações'}</button>
  </form>
}
