import { z } from 'zod'

export const states = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ')
const digits = (s: string) => s.replace(/\D/g, '')

function validCpf(s: string) {
  if (/^(\d)\1+$/.test(s)) return false
  for (const n of [9,10]) {
    let sum = 0
    for (let i = 0; i < n; i++) sum += Number(s[i]) * (n+1-i)
    if ((sum * 10 % 11) % 10 !== Number(s[n])) return false
  }
  return true
}

const text = z.string().trim().max(120, 'Use até 120 caracteres.')
const required = text.min(1, 'Preencha este campo.')
export const fullName = required.regex(/\S\s+\S/, 'Inclua seu sobrenome.')
export const profileSchema = z.object({
  cpf: text.regex(/^(\d{11}|\d{3}\.\d{3}\.\d{3}-\d{2})$/, 'Confira o formato do CPF.')
    .transform(digits).refine(validCpf, 'Confira os dígitos do CPF.'),
  cep: text.regex(/^\d{5}-?\d{3}$/, 'Informe os 8 dígitos do CEP.').transform(digits),
  street: required, district: required, city: required,
  state: z.enum(states, 'Selecione a UF.'),
  number: text.max(20, 'Use até 20 caracteres.'),
  noNumber: z.boolean(),
  complement: text,
}).refine(p => p.noNumber ? !p.number : !!p.number, {
  path:['number'], message:'Informe o número ou marque Sem número.',
})

export type Profile = z.infer<typeof profileSchema>
export const blank: Profile = {
  cpf:'', cep:'', street:'', district:'', city:'', state:'', number:'', noNumber:false, complement:'',
}
export function readProfile(form: FormData) {
  return profileSchema.safeParse({
    ...Object.fromEntries(form), noNumber:form.has('noNumber'),
    number:form.get('number') ?? '', complement:form.get('complement') ?? '',
  })
}
