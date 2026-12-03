import { z } from "zod"

const reserved = new Set(["admin", "login", "cadastro", "api", "confirmar-email",
  "recuperar-senha", "redefinir-senha", "exemplo"])

export const address = z.string().max(64).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .refine(value => !reserved.has(value))

export function suggestAddress(name: string) {
  const base = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 52).replace(/^-|-$/g, "") || "loja"
  return reserved.has(base) ? base + "-loja" : base
}
