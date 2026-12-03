"use server";

import { endCurrentAccountSession } from "@/server/session";

export async function signOut(): Promise<string | null> {
  try {
    await endCurrentAccountSession();
    return null;
  } catch {
    return "Não foi possível sair da conta. Tente novamente.";
  }
}
