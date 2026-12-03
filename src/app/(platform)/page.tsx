import type { Metadata } from "next";

import { ProductCatalog } from "@/features/products/product-catalog";
import type { ProductPage } from "@/features/products/types";
import { callProducts } from "@/server/products";

export const metadata: Metadata = { title: "Produtos" };
export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialPage: ProductPage | undefined;

  try {
    initialPage = await callProducts.list({});
  } catch {
    // The catalog can retry the initial request through its HTTP endpoint.
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-9 sm:px-8 sm:py-12 lg:px-12">
      <header className="mb-6 border-b border-border pb-5 sm:mb-8 sm:pb-6">
        <h1 className="font-(family-name:--font-display) text-4xl leading-none font-semibold tracking-[-0.045em] sm:text-6xl">
          Produtos
        </h1>
        <p className="mt-3 text-muted-foreground sm:text-lg">
          Explore o catálogo e veja as avaliações de cada produto.
        </p>
      </header>
      <ProductCatalog initialPage={initialPage} />
    </main>
  );
}
