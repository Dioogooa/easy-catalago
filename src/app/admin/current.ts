import { redirect, notFound } from 'next/navigation'
import { auth } from '@/auth'
import { prisma } from '@/lib/db/prisma'
import { include } from '@/lib/shop'

export async function currentShop() {
  const ownerId = (await auth())?.user?.id
  if (!ownerId) redirect('/login')
  const store = await prisma.store.findUnique({where:{ownerId},include})
  if (!store) notFound()
  return store
}
