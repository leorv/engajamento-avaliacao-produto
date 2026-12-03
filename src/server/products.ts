import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";

import {
  PRODUCT_PAGE_SIZE,
  type Product,
  type ProductPage,
} from "@/features/products/types";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

const productColumns =
  "id,name,price,description,image_url,external_link,created_at";

type ProductRow = {
  id: string;
  name: string;
  price: number | null;
  description: string | null;
  image_url: string;
  external_link: string;
  created_at: string;
};

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    description: row.description,
    imageUrl: row.image_url,
    externalLink: row.external_link,
    createdAt: row.created_at,
  };
}

const productId = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const cursorPayload = z.tuple([z.iso.datetime({ offset: true }), productId]);
const cursorSchema = z
  .string()
  .max(256)
  .regex(/^[a-zA-Z0-9_-]+$/)
  .transform((cursor, context) => {
    try {
      const payload = JSON.parse(Buffer.from(cursor, "base64url").toString());
      const result = cursorPayload.safeParse(payload);
      if (result.success) return result.data;
    } catch {
      // Invalid base64url payloads and malformed JSON share the same response.
    }

    context.addIssue({ code: "custom", message: "Cursor inválido." });
    return z.NEVER;
  });

const listProductsSchema = z.object({
  limit: z
    .string()
    .regex(/^[0-9]{1,2}$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(50))
    .default(PRODUCT_PAGE_SIZE),
  cursor: cursorSchema.optional(),
});

const httpsUrl = z
  .string()
  .trim()
  .max(2048)
  .pipe(z.url({ protocol: /^https$/ }))
  .transform((value) => new URL(value))
  .refine((url) => !url.username && !url.password)
  .transform((url) => url.href);

const createProductSchema = z.strictObject({
  name: z.string().trim().min(1).max(500),
  price: z
    .union([z.number(), z.string().trim()])
    .transform(String)
    .pipe(z.string().regex(/^\d{1,10}(?:[.,]\d{1,2})?$/))
    .transform((price) => price.replace(",", ".")),
  image: httpsUrl,
  url: httpsUrl,
});

const productsRouter = t.router({
  list: t.procedure
    .input(listProductsSchema)
    .query(async ({ input: { limit, cursor } }): Promise<ProductPage> => {
      const supabase = createSupabaseServerClient();
      let query = supabase
        .from("products")
        .select(productColumns)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(limit + 1);

      if (cursor) {
        const [createdAt, id] = cursor;
        query = query.or(
          `created_at.lt.${createdAt},and(created_at.eq.${createdAt},id.lt.${id})`,
        );
      }

      const { data, error } = await query;
      if (error) {
        console.error("Falha ao consultar catálogo.", { code: error.code });
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

      const page = data.slice(0, limit);
      const lastProduct = page[page.length - 1];
      const nextCursor =
        data.length > limit && lastProduct
          ? Buffer.from(
              JSON.stringify([lastProduct.created_at, lastProduct.id]),
            ).toString("base64url")
          : null;

      return { products: page.map(toProduct), nextCursor };
    }),
  create: t.procedure
    .input(z.preprocess((input) => input, createProductSchema))
    .mutation(async ({ input }) => {
      const supabase = createSupabaseServerClient();
      const { data, error } = await supabase
        .from("products")
        .insert({
          id: nanoid(),
          name: input.name,
          price: input.price,
          image_url: input.image,
          external_link: input.url,
        })
        .select(productColumns)
        .single();

      if (error) {
        console.error("Falha ao inserir produto.", { code: error.code });
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

      return toProduct(data);
    }),
});

export const callProducts = t.createCallerFactory(productsRouter)({});

export async function getProductById(id: string): Promise<Product | null> {
  if (!productId.safeParse(id).success) return null;

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(productColumns)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Falha ao consultar produto.", { code: error.code });
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  }

  return data ? toProduct(data) : null;
}
