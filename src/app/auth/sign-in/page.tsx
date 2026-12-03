import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";

import type { Metadata } from "next";
import Link from "next/link";

import { ProductBrand } from "@/components/product-brand";
import { SignInForm } from "@/features/sign-in/sign-in-form";

export const metadata: Metadata = { title: "Entrar" };

export default function SignInPage() {
  return (
    <div className="min-h-dvh bg-muted font-['DM_Sans_Variable',system-ui,sans-serif]">
      <header className="mx-auto max-w-7xl px-5 py-4 sm:px-8 lg:px-12">
        <ProductBrand />
      </header>
      <main className="mx-auto max-w-xl px-5 pt-8 pb-16 sm:px-8 sm:pt-16 lg:pt-24">
        <div className="rounded-xl border border-border bg-background px-6 pt-8 pb-7 sm:px-10 sm:pt-10 sm:pb-9">
          <h1 className="mb-7 font-['Bricolage_Grotesque_Variable',system-ui,sans-serif] text-4xl/[1.03] font-extrabold tracking-tight sm:mb-8 sm:text-5xl/[1.03]">
            Entre na sua conta
          </h1>
          <SignInForm />
          <div className="mt-7 border-t border-border pt-5 text-sm">
            <Link
              href="/auth/sign-up"
              className="rounded-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              Criar conta
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
