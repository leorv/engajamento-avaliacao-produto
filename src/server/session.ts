import { createHash, randomBytes } from "node:crypto";

import { cookies } from "next/headers";
import { cache } from "react";

import { createSupabaseServerClient } from "@/server/supabase";

export const accountSessionCookie = "account_session";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1_000;
const tokenFormat = /^[A-Za-z0-9_-]{43}$/;

type CurrentAccount = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
};

type SessionRow = {
  account: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createAccountSession(
  supabase: ReturnType<typeof createSupabaseServerClient>,
  accountId: string,
) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionDurationMs);

  const { error } = await supabase.from("account_sessions").insert({
    account_id: accountId,
    token_hash: hashToken(token),
    expires_at: expiresAt.toISOString(),
  });

  if (error) {
    console.error("Falha ao criar sessão no Supabase.", { code: error.code });
    throw new Error("Falha ao criar sessão.");
  }

  return { token, expiresAt };
}

export async function endCurrentAccountSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(accountSessionCookie)?.value;

  if (token && tokenFormat.test(token)) {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase
      .from("account_sessions")
      .delete()
      .eq("token_hash", hashToken(token));

    if (error) {
      console.error("Falha ao encerrar sessão no Supabase.", {
        code: error.code,
      });
      throw new Error("Falha ao encerrar sessão.");
    }
  }

  cookieStore.delete(accountSessionCookie);
}

export const getCurrentAccount = cache(
  async (): Promise<CurrentAccount | null> => {
    const token = (await cookies()).get(accountSessionCookie)?.value;

    if (!token || !tokenFormat.test(token)) {
      return null;
    }

    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("account_sessions")
      .select("account:accounts!inner(id,first_name,last_name,email)")
      .eq("token_hash", hashToken(token))
      .gt("expires_at", new Date().toISOString())
      .eq("account.active", true)
      .maybeSingle()
      .overrideTypes<SessionRow | null, { merge: false }>();

    if (error) {
      console.error("Falha ao consultar sessão no Supabase.", {
        code: error.code,
      });
      throw new Error("Falha ao consultar sessão.");
    }

    if (!data) {
      return null;
    }

    const { id, first_name, last_name, email } = data.account;
    return { id, firstName: first_name, lastName: last_name, email };
  },
);
