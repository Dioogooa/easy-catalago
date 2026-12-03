import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import type { PrivateProfile } from '@prisma/client'
import { blank, type Profile } from '@/lib/validations/profile'

function key() {
  const hex = process.env.PROFILE_KEY ?? ''
  if (!/^[\da-f]{64}$/i.test(hex)) throw new Error('Configure PROFILE_KEY.')
  return Buffer.from(hex, 'hex')
}

export function seal(userId: string, profile: Profile) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', key(), iv)
  cipher.setAAD(Buffer.from(userId))
  const body = Buffer.concat([cipher.update(JSON.stringify(profile)),cipher.final()])
  return {
    sealed: Buffer.concat([iv,cipher.getAuthTag(),body]).toString('base64'),
    cpf:null, cep:null, street:null, district:null, city:null, state:null,
    number:null, noNumber:false, complement:null,
  }
}

export function open(profile: PrivateProfile | null): Profile {
  if (!profile) return blank
  if (!profile.sealed) {
    const {cpf,cep,street,district,city,state,number,noNumber,complement} = profile
    return {cpf:cpf??'',cep:cep??'',street:street??'',district:district??'',
      city:city??'',state:state??'',number:number??'',noNumber,complement:complement??''}
  }
  const bytes = Buffer.from(profile.sealed, 'base64')
  const cipher = createDecipheriv('aes-256-gcm', key(), bytes.subarray(0,12))
  cipher.setAAD(Buffer.from(profile.userId))
  cipher.setAuthTag(bytes.subarray(12,28))
  return JSON.parse(Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString())
}
