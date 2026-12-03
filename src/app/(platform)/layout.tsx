import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";

import Link from "next/link";
import type { ReactNode } from "react";

import { ProductBrand } from "@/components/product-brand";
import { getCurrentAccount } from "@/server/session";

export default async function PlatformLayout({
  children,
}: {
  children: ReactNode;
}) {
  const account = await getCurrentAccount();

  return (
    <div className="min-h-dvh bg-catalog-surface [--font-display:'Bricolage_Grotesque_Variable'] font-['DM_Sans_Variable',system-ui,sans-serif]">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3.5 sm:px-8 lg:px-12">
          <ProductBrand />
          {account ? (
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-sm font-bold text-primary"
              >
                {Array.from(account.firstName)[0]?.toLocaleUpperCase("pt-BR")}
                {Array.from(account.lastName)[0]?.toLocaleUpperCase("pt-BR")}
              </span>
              <div className="min-w-0 text-sm wrap-anywhere">
                <p className="font-bold">
                  {account.firstName} {account.lastName}
                </p>
                <p className="text-muted-foreground">{account.email}</p>
              </div>
            </div>
          ) : (
            <Link
              href="/auth/sign-in"
              className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Entrar
            </Link>
          )}
        </div>
      </header>
      {children}
    </div>
  );
}
