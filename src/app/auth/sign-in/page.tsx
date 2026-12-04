import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";

import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductBrand } from "@/components/product-brand";
import { SignInForm } from "@/features/sign-in/sign-in-form";
import ratingArtwork from "../../../../public/images/sign-up-rating.webp";

export const metadata: Metadata = { title: "Entrar" };

export default function SignInPage() {
  return (
    <div className="min-h-dvh bg-catalog-surface font-['DM_Sans_Variable',system-ui,sans-serif]">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 sm:px-8 sm:py-5">
        <ProductBrand />
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Catálogo
        </Link>
      </header>
      <main className="mx-auto w-full max-w-lg px-5 pt-6 pb-12 sm:px-8 sm:pt-10 lg:max-w-6xl">
        <div className="grid overflow-hidden rounded-3xl border border-border bg-background lg:min-h-[38rem] lg:grid-cols-[1.05fr_1fr]">
          <div className="flex items-center px-6 py-8 sm:px-10 sm:py-11 lg:px-12 xl:px-16">
            <div className="w-full">
              <h1 className="font-['Bricolage_Grotesque_Variable',system-ui,sans-serif] text-4xl/[1.05] font-semibold tracking-[-0.045em] text-balance sm:text-5xl/[1.05]">
                Entre na sua conta
              </h1>
              <p className="mt-3 leading-relaxed text-muted-foreground">
                Acesse sua conta para avaliar os produtos do catálogo.
              </p>

              <div className="mt-7 sm:mt-8">
                <SignInForm />
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-2 border-t border-border pt-3 text-sm sm:mt-8">
                <span className="text-muted-foreground">
                  Ainda não tem conta?
                </span>
                <Link
                  href="/auth/sign-up"
                  className="inline-flex min-h-11 items-center rounded-sm font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Criar conta
                </Link>
              </div>
            </div>
          </div>
          <div
            aria-hidden="true"
            className="relative hidden bg-[#10308c] lg:block"
          >
            <Image
              alt=""
              className="object-cover object-[center_57%]"
              fill
              loading="eager"
              sizes="(min-width: 1152px) 530px, (min-width: 1024px) 46vw, 1px"
              src={ratingArtwork}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
