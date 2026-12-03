import { TRPCError } from "@trpc/server";

import { callAppRouter } from "@/server/router";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return Response.json(
      { message: "Envie os dados em formato JSON." },
      { status: 400 },
    );
  }

  let input: unknown;

  try {
    input = await request.json();
  } catch {
    return Response.json({ message: "Envie um JSON válido." }, { status: 400 });
  }

  try {
    const account = await callAppRouter.signUp(input);
    return Response.json(account, { status: 201 });
  } catch (error) {
    if (error instanceof TRPCError) {
      if (error.code === "BAD_REQUEST") {
        return Response.json(
          { message: "Confira os dados enviados." },
          { status: 400 },
        );
      }

      if (error.code === "CONFLICT") {
        return Response.json({ message: error.message }, { status: 409 });
      }
    }

    return Response.json(
      { message: "Não foi possível criar sua conta. Tente novamente." },
      { status: 500 },
    );
  }
}
