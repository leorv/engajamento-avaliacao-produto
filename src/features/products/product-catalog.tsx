"use client";

import {
  QueryClient,
  QueryClientProvider,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { ChevronRight, PackageOpen } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ProductImage } from "./product-image";
import { ProductPrice } from "./product-price";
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
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {products.map((product, index) => (
          <li key={product.id} className="min-w-0">
            <Link
              href={`/products/${product.id}`}
              prefetch={false}
              aria-describedby={
                typeof product.price === "number"
                  ? `catalog-price-${product.id}`
                  : undefined
              }
              aria-labelledby={`catalog-product-${product.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card hover:border-primary/55 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <ProductImage src={product.imageUrl} alt="" eager={index === 0} />
              <div className="flex flex-1 flex-col border-t border-border px-5 py-4">
                <h2
                  className="line-clamp-2 font-(family-name:--font-display) text-xl leading-tight font-semibold tracking-tight wrap-anywhere group-hover:text-primary"
                  id={`catalog-product-${product.id}`}
                >
                  {product.name}
                </h2>
                {product.description && (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed wrap-anywhere text-muted-foreground">
                    {product.description}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <ProductPrice
                    price={product.price}
                    className="text-lg font-bold text-primary tabular-nums"
                    id={`catalog-price-${product.id}`}
                  />
                  <span className="ml-auto grid size-9 place-items-center rounded-full bg-muted text-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <ChevronRight aria-hidden="true" size={18} />
                  </span>
                </div>
              </div>
            </Link>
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
