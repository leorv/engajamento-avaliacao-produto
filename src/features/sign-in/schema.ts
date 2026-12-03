import { z } from "zod";

import { signUpSchema } from "@/features/sign-up/schema";

export const signInSchema = z.strictObject({
  email: signUpSchema.shape.email,
  password: signUpSchema.shape.password,
});

export type SignInInput = z.input<typeof signInSchema>;
