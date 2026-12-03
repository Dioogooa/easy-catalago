import { profile } from "../profile"
import { afterAll, afterEach, describe, expect, it } from "vitest";
import { compare } from "bcryptjs";

import { prisma } from "@/lib/db/prisma";
import { registerUser } from "@/modules/auth/services/register.user"
const testEmails = [
    "cadastro@teste.com",
    "duplicado@teste.com",
    "rollback@teste.com",
    "senha@teste.com",
    "owner-rollback@teste.com",
]

describe("registerUser - Integração", () => {
    afterEach(async () => {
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

        await registerUser(data)

        const result = await registerUser({
            ...data,
            profile, storeName: "Outra Loja",
        })

        expect(result).toEqual({
            success: false,
            error: "EMAIL_ALREADY_EXISTS",
        })

        const users = await prisma.user.count({
            where: { email: data.email },
        })

        expect(users).toBe(1)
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