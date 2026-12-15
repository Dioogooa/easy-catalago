import { createHash, randomBytes } from 'node:crypto'
import { hash } from 'bcryptjs'
import type { LinkKind, Prisma } from '@prisma/client'
import { prisma } from '@/lib/db/prisma'
import { sendLink } from './mail'

const digestOf = (token: string) => createHash('sha256').update(token).digest('hex')

async function lock(tx: Prisma.TransactionClient, id: string) {
  await tx.$queryRaw`SELECT id FROM users WHERE id = ${id} FOR UPDATE`
  return tx.user.findUniqueOrThrow({where:{id}})
}

export async function issue(userId: string, kind: LinkKind, target: string, version: number) {
  const token = randomBytes(32).toString('hex')
  const digest = digestOf(token)
  try {
    await prisma.accountLink.deleteMany({where:{expiresAt:{lt:new Date(Date.now()-60000)}}})
    const result = await prisma.$transaction(async tx => {
      const user = await lock(tx, userId)
      if (user.sessionVersion !== version || (kind !== 'CHANGE' && target !== user.email) ||
        (kind === 'VERIFY' && user.emailVerified)) return 'invalid'
      const where = {userId_kind:{userId,kind}}
      const previous = await tx.accountLink.findUnique({where})
      if (previous && Date.now()-previous.createdAt.getTime()<60000) return 'wait'
      const expiresAt = new Date(Date.now()+(kind === 'RESET' ? 30 : 1440)*60000)
      const data = {digest,target,expiresAt,createdAt:new Date()}
      await tx.accountLink.upsert({where,create:{userId,kind,...data},update:data})
      return 'ready'
    })
    if (result !== 'ready') return result
    try {
      await sendLink(target,kind,token)
      return 'sent'
    } catch {
      await prisma.accountLink.updateMany({where:{digest},data:{expiresAt:new Date()}})
      return 'failed'
    }
  } catch {
    return 'failed'
  }
}

export async function consume(token: string, password?: string): Promise<LinkKind | null> {
  if (!/^[a-f0-9]{64}$/.test(token)) return null
  const where = {digest:digestOf(token)}
  try {
    const link = await prisma.accountLink.findUnique({where})
    if (!link || link.expiresAt <= new Date() || (link.kind === 'RESET') !== !!password) return null
    const passwordHash = password ? await hash(password,12) : undefined
    return await prisma.$transaction(async tx => {
      const user = await lock(tx,link.userId)
      if (link.kind !== 'CHANGE' && user.email !== link.target) return null
      const removed = await tx.accountLink.deleteMany({where:{...where,expiresAt:{gt:new Date()}}})
      if (!removed.count) return null
      const revoke = link.kind !== 'VERIFY'
      if (revoke) await tx.accountLink.deleteMany({where:{userId:user.id}})
      await tx.user.update({
        where:{id:user.id},
        data:{
          ...(passwordHash ? {passwordHash} : {email:link.target,emailVerified:new Date()}),
          ...(revoke ? {sessionVersion:{increment:1}} : {}),
        },
      })
      return link.kind
    })
  } catch {
    return null
  }
}
