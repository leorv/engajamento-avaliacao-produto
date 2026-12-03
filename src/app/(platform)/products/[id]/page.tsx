import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FeedbackForm } from "@/features/feedback/feedback-form";
import { ProductImage } from "@/features/products/product-image";
import { callFeedbackRouter } from "@/server/feedback";
import { getProductById } from "@/server/products";
import { getCurrentAccount } from "@/server/session";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "medium",
  timeZone: "America/Sao_Paulo",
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

  return (
    <main className="mx-auto max-w-6xl px-5 pt-8 pb-16 sm:px-8 sm:pt-12">
      <header className="grid items-center gap-6 border-b border-border pb-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] sm:gap-10 sm:pb-12">
        <ProductImage
          alt=""
          className="rounded-xl bg-muted"
          eager
          src={product.imageUrl}
        />
        <div className="min-w-0">
          <h1 className="font-['Bricolage_Grotesque_Variable',system-ui,sans-serif] text-4xl leading-tight font-semibold tracking-tight wrap-anywhere sm:text-5xl">
            {product.name}
          </h1>
          {product.description && (
            <p className="mt-3 max-w-prose text-base leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground sm:text-lg">
              {product.description}
            </p>
          )}
          <a
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-sm font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            href={product.externalLink}
          >
            Acessar produto
            <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </div>
      </header>

      <div className="max-w-2xl">
        <section aria-labelledby="feedback-title" className="pt-9 sm:pt-10">
          <h2
            className="font-['Bricolage_Grotesque_Variable',system-ui,sans-serif] text-3xl font-semibold tracking-tight"
            id="feedback-title"
          >
            Avaliações
          </h2>
          {feedback.length > 0 ? (
            <ul className="mt-1 divide-y divide-border">
              {feedback.map((item) => (
                <li className="space-y-2.5 py-5" key={item.id}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="rounded-full bg-muted px-2.5 py-1 font-bold whitespace-nowrap text-primary">
                      {item.score} de 5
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
            <p className="mt-3 mb-6 text-muted-foreground">
              Este produto ainda não tem avaliações.
            </p>
          )}
        </section>

        {account ? (
          <section
            aria-labelledby="new-feedback-title"
            className="mt-4 border-t border-border pt-7"
          >
            <h2
              className="mb-5 font-['Bricolage_Grotesque_Variable',system-ui,sans-serif] text-2xl font-semibold tracking-tight"
              id="new-feedback-title"
            >
              Sua avaliação
            </h2>
            <FeedbackForm key={product.id} productId={product.id} />
          </section>
        ) : (
          <div className="mt-5 rounded-lg bg-muted px-5 py-3">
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
