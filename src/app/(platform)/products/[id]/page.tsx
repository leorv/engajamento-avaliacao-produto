import { ArrowLeft, ArrowUpRight, MessageSquare, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FeedbackForm } from "@/features/feedback/feedback-form";
import { ReviewSummary } from "@/features/feedback/review-summary";
import { ProductImage } from "@/features/products/product-image";
import { ProductPrice } from "@/features/products/product-price";
import { callFeedbackRouter } from "@/server/feedback";
import { getProductById } from "@/server/products";
import { getCurrentAccount } from "@/server/session";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium",
  timeZone: "America/Sao_Paulo",
});

const averageFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export default async function ProductDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  const [feedback, account] = await Promise.all([
    callFeedbackRouter.list(product.id),
    getCurrentAccount(),
  ]);
  const reviewCount = feedback.length;
  const average = reviewCount
    ? averageFormatter.format(
        feedback.reduce((total, item) => total + item.score, 0) / reviewCount,
      )
    : null;

  return (
    <main className="mx-auto max-w-7xl px-5 pt-6 pb-16 sm:px-8 sm:pt-8 lg:px-12">
      <Link
        className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        href="/"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Voltar ao catálogo
      </Link>

      <header className="grid items-center gap-6 rounded-3xl border border-border bg-card p-4 sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-8 lg:gap-12 lg:p-8">
        <ProductImage
          alt=""
          className="rounded-2xl border border-border"
          eager
          src={product.imageUrl}
        />
        <div className="min-w-0 px-1 pb-2 md:py-4">
          <h1 className="font-(family-name:--font-display) text-3xl leading-[1.12] font-semibold tracking-[-0.035em] wrap-anywhere lg:text-4xl">
            {product.name}
          </h1>
          {average !== null && (
            <a
              className="mt-3 inline-flex min-h-9 flex-wrap items-center gap-x-2 rounded-sm text-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href="#feedback-title"
            >
              <Star
                aria-hidden="true"
                className="fill-current text-rating"
                size={16}
              />
              <span className="font-semibold tabular-nums">{average} de 5</span>
              <span className="text-muted-foreground">
                ({reviewCount} {reviewCount === 1 ? "avaliação" : "avaliações"})
              </span>
            </a>
          )}
          {product.description && (
            <p className="mt-3 max-w-prose text-base leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground">
              {product.description}
            </p>
          )}
          <ProductPrice
            price={product.price}
            className="mt-5 text-2xl font-bold text-primary tabular-nums"
          />
          <a
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href={product.externalLink}
          >
            Ver na loja
            <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </div>
      </header>

      <ReviewSummary productId={product.id} reviews={feedback} />

      <div className="mt-8 grid items-start gap-5 sm:mt-10 sm:gap-7 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-10">
        <section aria-labelledby="feedback-title" className="min-w-0">
          <h2
            className="mb-4 font-(family-name:--font-display) text-2xl font-semibold tracking-tight sm:text-3xl"
            id="feedback-title"
          >
            Avaliações
          </h2>
          {feedback.length > 0 ? (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card px-5 sm:px-6">
              {feedback.map((item) => (
                <li className="space-y-2.5 py-5" key={item.id}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="inline-flex gap-0.5 text-rating">
                      <span className="sr-only">
                        {item.score} de 5 estrelas
                      </span>
                      {[1, 2, 3, 4, 5].map((score) => (
                        <Star
                          aria-hidden="true"
                          className={
                            score <= item.score ? "fill-current" : "opacity-55"
                          }
                          key={score}
                          size={16}
                          strokeWidth={1.6}
                        />
                      ))}
                    </span>
                    <time
                      className="text-muted-foreground"
                      dateTime={item.createdAt}
                    >
                      {dateFormatter.format(new Date(item.createdAt))}
                    </time>
                  </div>
                  <p className="leading-relaxed wrap-anywhere whitespace-pre-wrap">
                    {item.comment}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 text-muted-foreground sm:p-6">
              <MessageSquare
                aria-hidden="true"
                className="shrink-0 text-primary"
                size={20}
              />
              Este produto ainda não tem avaliações.
            </p>
          )}
        </section>

        {account ? (
          <section
            aria-labelledby="new-feedback-title"
            className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-6"
          >
            <h2
              className="mb-5 font-(family-name:--font-display) text-2xl font-semibold tracking-tight"
              id="new-feedback-title"
            >
              Sua avaliação
            </h2>
            <FeedbackForm key={product.id} productId={product.id} />
          </section>
        ) : (
          <div className="rounded-2xl border border-border bg-muted px-5 py-4">
            <Link
              className="inline-flex min-h-11 items-center rounded-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              href="/auth/sign-in"
            >
              Entrar para avaliar
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
