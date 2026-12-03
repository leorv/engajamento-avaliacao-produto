"use client";

import {
  QueryClient,
  QueryClientProvider,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { PackageOpen } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ProductImage } from "./product-image";
import type { Product, ProductPage } from "./types";

async function fetchProductPage(cursor: string | null, signal: AbortSignal) {
  const params = new URLSearchParams();
  if (cursor) params.set("cursor", cursor);
  const url = cursor ? `/api/v1/products?${params}` : "/api/v1/products";
  const response = await fetch(url, { signal });

  if (!response.ok) throw new Error("Falha ao carregar os produtos.");

  return {
    products: (await response.json()) as Product[],
    nextCursor: response.headers.get("X-Next-Cursor"),
  };
}

function CatalogGrid({ initialPage }: { initialPage?: ProductPage }) {
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchNextPageError,
    isFetching,
    isPending,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["products"],
    queryFn: ({ pageParam, signal }) => fetchProductPage(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
    initialData: initialPage
      ? { pages: [initialPage], pageParams: [null] }
      : undefined,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const loadMoreTarget = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = loadMoreTarget.current;
    if (
      !element ||
      !hasNextPage ||
      isFetching ||
      isFetchNextPageError ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          observer.disconnect();
          void fetchNextPage({ cancelRefetch: false });
        }
      },
      { rootMargin: "240px 0px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchNextPageError, isFetching]);

  if (isPending) {
    return (
      <p role="status" className="text-muted-foreground">
        Carregando produtos…
      </p>
    );
  }

  if (!data && error) {
    return (
      <div className="space-y-4 border-t border-border pt-6">
        <p role="alert" className="text-destructive">
          Não foi possível carregar os produtos.
        </p>
        <Button disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? "Carregando produtos…" : "Tentar novamente"}
        </Button>
      </div>
    );
  }

  const productsById = new Map<string, Product>();
  for (const page of data?.pages ?? []) {
    for (const product of page.products) productsById.set(product.id, product);
  }
  const products = Array.from(productsById.values());

  if (products.length === 0) {
    return (
      <div className="flex items-center gap-4 border-y border-border py-8 text-muted-foreground">
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted text-primary">
          <PackageOpen aria-hidden="true" size={23} strokeWidth={1.5} />
        </span>
        <p>Nenhum produto disponível no momento.</p>
      </div>
    );
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product, index) => (
          <li key={product.id} className="min-w-0 border-b border-border pb-5">
            <ProductImage
              src={product.imageUrl}
              alt=""
              eager={index === 0}
              className="rounded-lg"
            />
            <h2 className="mt-4 font-[family-name:var(--font-display,'Bricolage_Grotesque_Variable')] text-2xl leading-tight font-semibold tracking-tight wrap-anywhere">
              <Link
                href={`/products/${product.id}`}
                prefetch={false}
                className="rounded text-foreground underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                {product.name}
              </Link>
            </h2>
            {product.description && (
              <p className="mt-2 line-clamp-3 max-w-prose text-sm leading-relaxed wrap-anywhere text-muted-foreground">
                {product.description}
              </p>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-col items-center gap-3 text-center">
        {isFetchNextPageError && (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível carregar mais produtos.
          </p>
        )}
        {hasNextPage ? (
          <Button
            ref={loadMoreTarget}
            disabled={isFetching}
            onClick={() => void fetchNextPage({ cancelRefetch: false })}
          >
            {isFetching
              ? "Carregando produtos…"
              : isFetchNextPageError
                ? "Tentar novamente"
                : "Carregar mais"}
          </Button>
        ) : (
          <p role="status" className="text-sm text-muted-foreground">
            Todos os produtos foram exibidos.
          </p>
        )}
      </div>
    </>
  );
}

export function ProductCatalog({ initialPage }: { initialPage?: ProductPage }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <CatalogGrid initialPage={initialPage} />
    </QueryClientProvider>
  );
}
