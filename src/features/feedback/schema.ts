import { z } from "zod";

export const feedbackSchema = z.strictObject({
  score: z
    .number({ error: "Selecione uma nota de 1 a 5." })
    .int("Selecione uma nota inteira.")
    .min(1, "Selecione uma nota de 1 a 5.")
    .max(5, "Selecione uma nota de 1 a 5."),
  comment: z
    .string({ error: "Escreva um comentário." })
    .trim()
    .min(1, "Escreva um comentário.")
    .refine(
      (comment) => Array.from(comment).length <= 2000,
      "Use até 2.000 caracteres.",
    )
    .refine(
      (comment) => !comment.includes("\0"),
      "O comentário contém um caractere inválido.",
    ),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;
