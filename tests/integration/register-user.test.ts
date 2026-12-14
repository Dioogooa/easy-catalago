import { profile } from "../profile"
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";
import { compare } from "bcryptjs";

import { prisma } from "@/lib/db/prisma";
import { registerUser } from "@/modules/auth/services/register.user"
import { registerUserAction } from "@/modules/auth/actions/register.user"

vi.mock("@/auth", () => ({signIn: vi.fn()}))
const testEmails = [
    "cadastro@teste.com",
    "duplicado@teste.com",
    "rollback@teste.com",
    "senha@teste.com",
    "owner-rollback@teste.com",
    "smtp-indisponivel@teste.com",
]

describe("registerUser - Integração", () => {
    afterEach(async () => {
        vi.unstubAllEnvs()
        await prisma.user.deleteMany({
            where: {
                email: { in: testEmails },
            },
        })
    })

    afterAll(async () => {
        await prisma.$disconnect()
    })
    it("deve criar usuário e loja com sucesso", async () => {
        const result = await registerUser({
            name: "Usuário Teste",
            email: "cadastro@teste.com",
            password: "Teste@123",
            profile, storeName: "Loja de Teste",
        })

        expect(result.success).toBe(true)

        const user = await prisma.user.findUnique({
            where: { email: "cadastro@teste.com" },
            include: { store: true },
        })

        expect(user).not.toBeNull()
        expect(user?.name).toBe("Usuário Teste")
        expect(user?.store?.name).toBe("Loja de Teste")
        expect(user?.store?.slug).toBeTruthy()
    })

    it("deve retornar EMAIL_ALREADY_EXISTS quando o e-mail já estiver cadastrado", async () => {
        const data = {
            name: "Usuário Teste",
            email: "duplicado@teste.com",
            password: "Teste@123",
            profile, storeName: "Minha Loja",
        }

        const results = await Promise.all([registerUser(data), registerUser({...data, storeName: "Outra Loja"})])
        expect(results).toContainEqual({success: false, error: "EMAIL_ALREADY_EXISTS"})
        expect(results.filter(result => result.success)).toHaveLength(1)

        const users = await prisma.user.count({
            where: { email: data.email },
        })

        expect(users).toBe(1)
        expect(await prisma.store.count({where:{owner:{email:data.email}}})).toBe(1)
    })

    it("confirma a loja e permite reenviar se o SMTP local estiver indisponível", async () => {
        const email = "smtp-indisponivel@teste.com"
        vi.stubEnv("SMTP_HOST", "127.0.0.1")
        vi.stubEnv("SMTP_PORT", "1")
        const form = new FormData()
        for (const [key, value] of Object.entries({...profile, email, name:"Usuário Teste",
            password:"Teste@123", confirmPassword:"Teste@123", storeName:"Loja de Teste"})) {
            form.set(key, String(value))
        }
        const result = await registerUserAction({status:"idle",message:""}, form)
        expect(result).toMatchObject({status:"success",message:"Loja criada.",emailDelivery:"unavailable"})
        const user = await prisma.user.findUniqueOrThrow({where:{email},include:{store:true}})
        expect(user.store?.publication).toBe("DRAFT")
        expect(await prisma.accountLink.count({where:{userId:user.id,expiresAt:{gt:new Date()}}})).toBe(0)
    })

    it("deve reverter a criação do usuário quando a loja não puder ser criada", async () => {
        await expect(
            registerUser({
                name: "Novo Usuário",
                email: "rollback@teste.com",
                password: "Teste@123",
                profile, storeName: "Inválida\u0000",
            }),
        ).rejects.toThrow()

        const user = await prisma.user.findUnique({
            where: { email: "rollback@teste.com" },
        })

        expect(user).toBeNull()
    })

    it("deve armazenar o hash da senha, nunca a senha original", async () => {
        const password = "SenhaSegura@123"

        await registerUser({
            name: "Usuário Senha",
            email: "senha@teste.com",
            password,
            profile, storeName: "Loja da Senha",
        })

        const user = await prisma.user.findUnique({
            where: { email: "senha@teste.com" },
        })

        expect(user).not.toBeNull()
        expect(user?.passwordHash).not.toBe(password)

        const passwordIsValid = await compare(
            password,
            user?.passwordHash ?? "",
        )

        expect(passwordIsValid).toBe(true)
    })
})
