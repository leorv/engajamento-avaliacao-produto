import { Sparkles } from "lucide-react";
import { Suspense } from "react";

import { getReviewSummary } from "@/server/review-summary";

type ReviewSummaryProps = {
  productId: string;
  reviews: { score: number; comment: string }[];
};

async function ReviewSummaryContent({
  productId,
  reviews,
}: ReviewSummaryProps) {
  if (!reviews.length) {
    return (
      <p className="text-muted-foreground">
        Ainda não há avaliações para resumir.
      </p>
    );
  }

  const summary = await getReviewSummary(productId, reviews);

  return summary ? (
    <>
      <p className="leading-relaxed wrap-anywhere whitespace-pre-line">
        {summary}
      </p>
      <p className="mt-3 text-sm text-muted-foreground">
        Gerado por IA com base em {reviews.length}{" "}
        {reviews.length === 1 ? "avaliação publicada" : "avaliações publicadas"}
        .
      </p>
    </>
  ) : (
    <p className="text-muted-foreground">Resumo indisponível no momento.</p>
  );
}

export function ReviewSummary(props: ReviewSummaryProps) {
  return (
    <section
      aria-labelledby="review-summary-title"
      className="mt-6 rounded-2xl border border-primary/25 bg-muted p-5 sm:mt-8 sm:p-6"
    >
      <h2
        className="flex items-center gap-3 font-(family-name:--font-display) text-xl font-semibold tracking-tight sm:text-2xl"
        id="review-summary-title"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles aria-hidden="true" size={18} />
        </span>
        Resumo por IA
      </h2>
      <div className="mt-3">
        <Suspense
          fallback={
            <p role="status" className="text-muted-foreground">
              Gerando resumo das avaliações…
            </p>
          }
        >
          <ReviewSummaryContent {...props} />
        </Suspense>
      </div>
    </section>
  );
}
