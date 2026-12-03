import { createHash, timingSafeEqual } from "node:crypto";
import { TRPCError } from "@trpc/server";

import { callProducts } from "@/server/products";

export const runtime = "nodejs";

function isBadRequest(error: unknown) {
  return error instanceof TRPCError && error.code === "BAD_REQUEST";
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;

  try {
    const { products, nextCursor } = await callProducts.list({
      limit: params.get("limit") ?? undefined,
      cursor: params.get("cursor") ?? undefined,
    });
    const headers = new Headers({ "Cache-Control": "no-store" });
    if (nextCursor) headers.set("X-Next-Cursor", nextCursor);
    return Response.json(products, { headers });
  } catch (error) {
    if (isBadRequest(error)) {
      return Response.json(
        { message: "Confira os parâmetros de paginação." },
        { status: 400 },
      );
    }

    return Response.json(
      { message: "Não foi possível carregar os produtos. Tente novamente." },
      { status: 500 },
    );
  }
}

function hasWriteToken(request: Request, expectedToken: string | undefined) {
  const token = /^Bearer +(\S+)$/i.exec(
    request.headers.get("authorization") ?? "",
  )?.[1];
  if (!token || !expectedToken) return false;

  const provided = createHash("sha256").update(token).digest();
  const expected = createHash("sha256").update(expectedToken).digest();
  return timingSafeEqual(provided, expected);
}

export async function POST(request: Request) {
  if (!hasWriteToken(request, process.env.PRODUCT_WRITE_TOKEN)) {
    return Response.json(
      { message: "Token de operação ausente ou inválido." },
      { headers: { "WWW-Authenticate": "Bearer" }, status: 401 },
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

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ message: "Envie um JSON válido." }, { status: 400 });
  }

  try {
    const product = await callProducts.create(input);
    return Response.json(product, { status: 201 });
  } catch (error) {
    if (isBadRequest(error)) {
      return Response.json(
        { message: "Confira o nome do produto e os endereços HTTPS." },
        { status: 400 },
      );
    }

    return Response.json(
      { message: "Não foi possível inserir o produto. Tente novamente." },
      { status: 500 },
    );
  }
}
