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
    const product = await callProducts.create(input);
    return Response.json(product, { status: 201 });
  } catch (error) {
    if (isBadRequest(error)) {
      return Response.json(
        { message: "Confira o nome, o preço e os endereços HTTPS do produto." },
        { status: 400 },
      );
    }

    return Response.json(
      { message: "Não foi possível inserir o produto. Tente novamente." },
      { status: 500 },
    );
  }
}
