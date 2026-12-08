import { seal } from "./profile"
import type { Profile } from "@/lib/validations/profile"
import { hash } from "bcryptjs"
import type { z } from "zod"
import { Prisma } from "@prisma/client"
import { randomInt } from "node:crypto"
import { prisma } from "@/lib/db/prisma"
import { suggestAddress } from "@/lib/store-address"
import type { registerSchema } from "@/lib/validations/auth.schema"

type RegisterUserInput = Omit<z.infer<typeof registerSchema>, "confirmPassword">

export function collision(error: unknown, field: string) {
  return error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002" && Array.isArray(error.meta?.target) &&
    error.meta.target.includes(field)
}

export async function registerUser(data: RegisterUserInput & { profile: Profile }) {
  const passwordHash = await hash(data.password, 12)
  const base = suggestAddress(data.storeName)
  for (let attempt = 1; ; attempt++) {
    const suffix = attempt < 6 ? attempt : randomInt(10000, 1000000)
    const slug = attempt === 1 ? base : `${base}-${suffix}`
    try {
      const result = await prisma.$transaction(async tx => {
        const user = await tx.user.create({
          data: { name: data.name, email: data.email, passwordHash },
          select: { id: true, name: true, email: true },
        })
        await tx.privateProfile.create({ data: { userId: user.id, ...seal(user.id, data.profile) } })
        const store = await tx.store.create({
          data: { name: data.storeName, slug, ownerId: user.id, settings: { create: {} } },
          select: { id: true, name: true, slug: true },
        })
        return { user, store }
      })
      return { success: true as const, data: result }
    } catch (error) {
      if (collision(error, "email")) {
        return { success: false as const, error: "EMAIL_ALREADY_EXISTS" as const }
      }
      if (!collision(error, "slug") || attempt >= 10) throw error
    }
  }
}
