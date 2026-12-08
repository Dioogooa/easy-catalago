'use client'

import { useState } from 'react'
import { blank, states, type Profile } from '@/lib/validations/profile'

export function ProfileFields({initial=blank, errors={}}:{
  initial?:Profile
  errors?:Record<string,string[]|undefined>
}) {
  const [values,set] = useState(initial)
  function field(name:Exclude<keyof Profile,'noNumber'>,label:string,placeholder='',auto='off') {
    const error = errors[name]?.[0]
    const props = {
      id:name,name,value:values[name],autoComplete:auto,required:name !== 'complement',
      'aria-invalid':!!error,'aria-describedby':error ? name+'-error' : undefined,
      onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLSelectElement>) => set({...values,[name]:e.target.value}),
    }
    return <div className="field">
      <label htmlFor={name}>{label}</label>
      {name === 'state' ? <select {...props}><option value="">Selecione</option>
        {states.map(uf => <option key={uf}>{uf}</option>)}</select> :
        <input {...props} placeholder={placeholder} inputMode={['cpf','cep'].includes(name)?'numeric':'text'}
          disabled={name==='number' && values.noNumber} maxLength={120}/>}
      {error && <small className="error" id={name+'-error'}>{error}</small>}
    </div>
  }
  return <div className="fields">
    <p>Usamos CPF e endereço para identificar o titular da conta. Eles ficam privados e não aparecem na vitrine.</p>
    <div className="columns">{field('cpf','CPF','000.000.000-00')}{field('cep','CEP','00000-000','postal-code')}</div>
    {field('street','Logradouro','Rua, avenida ou travessa','address-line1')}
    <div className="columns">{field('number','Número')}
      <label className="check"><input name="noNumber" type="checkbox" checked={values.noNumber}
        onChange={e=>set({...values,noNumber:e.target.checked})}/> Sem número</label>
    </div>
    {field('complement','Complemento (opcional)','Apartamento, bloco ou sala')}
    {field('district','Bairro')}
    <div className="columns">{field('city','Cidade','','address-level2')}{field('state','UF','','address-level1')}</div>
  </div>
}
