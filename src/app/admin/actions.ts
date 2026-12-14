'use server'

import { auth } from '@/auth'
import { prisma } from '@/lib/db/prisma'
import { address, suggestAddress } from '@/lib/store-address'
import { collision } from '@/modules/auth/services/register.user'
import { revalidateSettings } from './revalidate-settings'
import { redirect } from 'next/navigation'
import { z } from 'zod'

export type Feedback = { message: string; ok?: boolean; suggestion?: string; refreshNeeded?: boolean }

export async function save(_state: Feedback, form: FormData): Promise<Feedback> {
  const ownerId = (await auth())?.user?.id
  if (!ownerId) redirect('/login')
  const slug = form.get('slug')
  const layout = z.enum(['GRID','LIST']).safeParse(form.get('layout'))
  if (!layout.success) return { message: 'Confira os campos.' }
  const store = await prisma.store.findUnique({ where: { ownerId } })
  if (!store || store.publication === 'SUSPENDED') return { message: 'Esta loja não permite salvar alterações.' }
  if (store.firstPublishedAt) {
    if (slug !== null) return { message: 'Esta loja não permite alterar o endereço.' }
    try {
      await prisma.store.update({
        where: { ownerId, publication: { not: 'SUSPENDED' }, firstPublishedAt: { not: null } },
        data: { settings: { upsert: { create: { layout: layout.data }, update: { layout: layout.data } } } },
      })
    } catch {
      return { message: 'Não foi possível salvar. Atualize a página e tente novamente.' }
    }
    return revalidateSettings('Exibição dos produtos atualizada.')
  }
  if (typeof slug !== 'string') return { message: 'Confira os campos.' }
  if (slug !== store.slug && !address.safeParse(slug).success) {
    return { message: 'Endereço reservado ou inválido. Use letras minúsculas sem acentos, números e hífens entre palavras.', suggestion: suggestAddress(slug) }
  }
  try {
    await prisma.store.update({
      where: { ownerId, publication: 'DRAFT', firstPublishedAt: null, slug: store.slug },
      data: { slug, settings: { upsert: { create: { layout: layout.data }, update: { layout: layout.data } } } },
    })
  } catch (error) {
    if (!collision(error,'slug')) return { message: 'Não foi possível salvar. Atualize a página e tente novamente.' }
    const base = suggestAddress(slug)
    const options = Array.from({ length: 30 }, (_, i) => base + '-' + (i+2))
    const used = await prisma.store.findMany({ where: { slug: { in: options } }, select: { slug: true } })
    return { message: 'Esse endereço já está em uso.', suggestion: options.find(s => !used.some(row => row.slug === s)) ?? base+'-'+Date.now().toString(36) }
  }
  return revalidateSettings(slug === store.slug ? 'Exibição dos produtos atualizada.' : 'Endereço e exibição salvos no rascunho.')
}
