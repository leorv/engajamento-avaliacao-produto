import { TRPCError } from "@trpc/server";

import { callFeedbackRouter } from "@/server/feedback";
import { hasTrustedOrigin } from "@/server/http";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!hasTrustedOrigin(request)) {
    return Response.json(
      { message: "Origem da requisição inválida." },
      { status: 403 },
    );
  }

  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return Response.json(
      { message: "Envie os dados em formato JSON." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Envie um JSON válido." }, { status: 400 });
  }

  const { id } = await params;
  try {
    const feedback = await callFeedbackRouter.create({ productId: id, body });
    return Response.json(feedback, { status: 201 });
  } catch (error) {
    if (error instanceof TRPCError) {
      switch (error.code) {
        case "BAD_REQUEST":
          return Response.json(
            { message: "Confira os dados da avaliação." },
            { status: 400 },
          );
        case "UNAUTHORIZED":
          return Response.json(
            { message: "Entre na sua conta para avaliar." },
            { status: 401 },
          );
        case "NOT_FOUND":
          return Response.json(
            { message: "Produto não encontrado." },
            { status: 404 },
          );
      }
    }

    return Response.json(
      { message: "Não foi possível publicar sua avaliação. Tente novamente." },
      { status: 500 },
    );
  }
}
