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
    <main className="mx-auto w-full max-w-7xl px-5 pt-9 pb-16 sm:px-8 sm:pt-12 lg:px-12">
      <h1 className="mb-6 font-[family-name:var(--font-display,'Bricolage_Grotesque_Variable')] text-5xl leading-none font-semibold tracking-[-0.05em] sm:mb-9 sm:text-6xl lg:text-7xl">
        Produtos
      </h1>
      <ProductCatalog initialPage={initialPage} />
    </main>
  );
}
