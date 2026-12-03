import { TRPCError } from "@trpc/server";
import { genSalt, hash } from "bcryptjs";
import { nanoid } from "nanoid";
import { z } from "zod";

import { signUpSchema } from "@/features/sign-up/schema";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

const appRouter = t.router({
  signUp: t.procedure
    .input(z.preprocess((input) => input, signUpSchema))
    .mutation(async ({ input }) => {
      const supabase = createSupabaseServerClient();
      const id = nanoid();
      const salt = await genSalt(12);
      const passwordHash = await hash(input.password, salt);

      const { error } = await supabase.from("accounts").insert({
        id,
        first_name: input.firstName,
        last_name: input.lastName,
        email: input.email,
        password: passwordHash,
        salt,
      });

      if (
        error?.code === "23505" &&
        error.message.includes('"accounts_email_key"')
      ) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Já existe uma conta com este e-mail.",
        });
      }

      if (error) {
        console.error("Falha ao gravar cadastro no Supabase.", {
          code: error.code,
        });
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

      return { id };
    }),
});

export const callAppRouter = t.createCallerFactory(appRouter)({});
