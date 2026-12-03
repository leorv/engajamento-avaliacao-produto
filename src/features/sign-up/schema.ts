import { z } from "zod";

export const signUpSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "Informe seu primeiro nome.")
      .max(100, "Use até 100 caracteres.")
      .regex(/^[^\p{Cc}]+$/u, "Informe um nome válido."),
    lastName: z
      .string()
      .trim()
      .min(1, "Informe seu sobrenome.")
      .max(100, "Use até 100 caracteres.")
      .regex(/^[^\p{Cc}]+$/u, "Informe um sobrenome válido."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(254, "Informe um e-mail válido.")
      .pipe(z.email("Informe um e-mail válido.")),
    password: z
      .string()
      .min(8, "Use pelo menos 8 caracteres.")
      .refine((password) => new TextEncoder().encode(password).length <= 72, {
        message: "Use uma senha de até 72 bytes.",
      }),
    confirmPassword: z.string().min(1, "Confirme sua senha."),
  })
  .refine(({ password, confirmPassword }) => password === confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas precisam ser iguais.",
  });

export type SignUpInput = z.infer<typeof signUpSchema>;
