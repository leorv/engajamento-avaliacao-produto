import { TRPCError } from "@trpc/server";
import { NextResponse } from "next/server";

import { hasTrustedOrigin } from "@/server/http";
import { accountSessionCookie } from "@/server/session";
import { callSignInRouter } from "@/server/sign-in";

export const runtime = "nodejs";

const headers = { "Cache-Control": "no-store" };

function errorResponse(status: number, message: string) {
  return NextResponse.json({ message }, { status, headers });
}

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) {
    return errorResponse(403, "Origem da requisição inválida.");
  }

  const contentType = request.headers.get("content-type");
  if (contentType?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return errorResponse(400, "Envie os dados em formato JSON.");
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return errorResponse(400, "Envie um JSON válido.");
  }

  try {
    const session = await callSignInRouter.signIn(input);
    const response = NextResponse.json({ ok: true }, { headers });

    response.cookies.set(accountSessionCookie, session.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: session.expiresAt,
    });

    return response;
  } catch (error) {
    if (error instanceof TRPCError) {
      if (error.code === "BAD_REQUEST") {
        return errorResponse(400, "Confira os dados enviados.");
      }

      if (error.code === "UNAUTHORIZED") {
        return errorResponse(401, error.message);
      }
    }

    return errorResponse(500, "Não foi possível entrar. Tente novamente.");
  }
}
