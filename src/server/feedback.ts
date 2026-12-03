import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";

import { feedbackSchema } from "@/features/feedback/schema";
import { getProductById } from "@/server/products";
import { getCurrentAccount } from "@/server/session";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

type FeedbackRow = {
  id: string;
  score: number;
  comment: string;
  created_at: string;
};

function toPublicFeedback(row: FeedbackRow) {
  return {
    id: row.id,
    score: row.score,
    comment: row.comment,
    createdAt: row.created_at,
  };
}

const authenticatedProcedure = t.procedure.use(async ({ next }) => {
  const account = await getCurrentAccount();
  if (!account) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  return next({ ctx: { accountId: account.id } });
});

const feedbackRouter = t.router({
  list: t.procedure.input(z.string()).query(async ({ input: productId }) => {
    const supabase = createSupabaseServerClient();
    const feedback: ReturnType<typeof toPublicFeedback>[] = [];
    let cursor: FeedbackRow | undefined;

    for (;;) {
      const { data, error } = await supabase.rpc("list_product_feedback_page", {
        target_product_id: productId,
        before_created_at: cursor?.created_at ?? null,
        before_id: cursor?.id ?? null,
      });

      if (error || !Array.isArray(data)) {
        console.error("Falha ao listar avaliações no Supabase.", {
          code: error?.code,
        });
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

      const rows: FeedbackRow[] = data;
      cursor = rows.at(-1);
      if (!cursor) {
        return feedback;
      }

      for (const row of rows) {
        feedback.push(toPublicFeedback(row));
      }
    }
  }),
  create: authenticatedProcedure
    .input(
      z.object({
        productId: z.string(),
        body: z.preprocess((input) => input, feedbackSchema),
      }),
    )
    .mutation(async ({ input: { productId, body }, ctx }) => {
      const product = await getProductById(productId);
      if (!product) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const supabase = createSupabaseServerClient();
      const { data, error } = await supabase
        .from("products_feedbacks")
        .insert({
          id: nanoid(),
          score: body.score,
          comment: body.comment,
          created_by: ctx.accountId,
          product_id: product.id,
        })
        .select("id, score, comment, created_at")
        .single<FeedbackRow>();

      if (error?.code === "23503") {
        if (error.message.includes('"products_feedbacks_product_id_fkey"')) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        if (error.message.includes('"products_feedbacks_created_by_fkey"')) {
          throw new TRPCError({ code: "UNAUTHORIZED" });
        }
      }

      if (error) {
        console.error("Falha ao publicar avaliação no Supabase.", {
          code: error.code,
        });
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

      return toPublicFeedback(data);
    }),
});

export const callFeedbackRouter = t.createCallerFactory(feedbackRouter)({});
