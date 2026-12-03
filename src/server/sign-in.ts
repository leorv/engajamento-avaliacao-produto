import { TRPCError } from "@trpc/server";
import { compare } from "bcryptjs";
import { z } from "zod";

import { signInSchema } from "@/features/sign-in/schema";
import { createAccountSession } from "@/server/session";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

// A ausência de uma conta também exige uma comparação bcrypt com custo 12.
const dummyPasswordHash =
  "$2b$12$fn.pAOHJC8L4CjSx76/AQeerg5Hixjoo2NksPD/2w/gyDR9Qxosq2";

const signInRouter = t.router({
  signIn: t.procedure
    .input(z.preprocess((input) => input, signInSchema))
    .mutation(async ({ input }) => {
      const supabase = createSupabaseServerClient();
      const { data: account, error } = await supabase
        .from("accounts")
        .select("id,password,active")
        .eq("email", input.email)
        .maybeSingle();

      if (error) {
        console.error("Falha ao consultar credenciais no Supabase.", {
          code: error.code,
        });
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

      const passwordMatches = await compare(
        input.password,
        account?.password ?? dummyPasswordHash,
      );

      if (!account?.active || !passwordMatches) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "E-mail ou senha inválidos.",
        });
      }

      return createAccountSession(supabase, account.id);
    }),
});

export const callSignInRouter = t.createCallerFactory(signInRouter)({});
