import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";

import Link from "next/link";
import type { ReactNode } from "react";

import { ProductBrand } from "@/components/product-brand";
import { AccountMenu } from "@/features/account/account-menu";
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
            <AccountMenu
              firstName={account.firstName}
              lastName={account.lastName}
              email={account.email}
            />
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
