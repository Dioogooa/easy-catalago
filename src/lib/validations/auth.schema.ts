import { fullName } from "./profile"
import { z } from "zod";
import { isWithinBcryptLimit } from "../utils/passwords";

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, "E-mail obrigatório")
        .max(254, 'E-mail muito longo').pipe(z.email("Formato de e-mail inválido")),

    password: z
        .string()
        .min(1, "Senha obrigatória")
});

export const registerSchema = z.object({
    name: fullName,

    email: z
        .string()
        .trim()
        .toLowerCase()
        .min(1, 'E-mail obrigatório')
        .max(254, 'E-mail muito longo').pipe(z.email('Formato de e-mail inválido')),

    password: z
        .string()
        .min(8, 'Senha deve ter ao menos 8 caracteres')
        .max(64, 'Senha deve ter no máximo 64 caracteres')
        .regex(/[A-Z]/, 'Deve conter ao menos uma letra maiúscula')
        .regex(/[a-z]/, 'Deve conter ao menos uma letra minúscula')
        .regex(/[0-9]/, 'Deve conter ao menos um número')
        .regex(/[\p{P}\p{S}]/u, 'Deve conter ao menos um caractere especial')
        .refine(isWithinBcryptLimit, 'Senha muito longa'),

    confirmPassword: z
        .string()
        .min(1, "Confirme sua senha"),


    storeName: z
        .string()
        .trim()
        .max(120, 'Use até 120 caracteres').min(2, 'Nome da loja muito curto')
})
    .refine((data) => data.password === data.confirmPassword,
        {
            message: 'As senhas não coincidem',
            path: ['confirmPassword'],
        },
    )
