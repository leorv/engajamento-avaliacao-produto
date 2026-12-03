"use client";

import { ChevronRight, LogOut, X } from "lucide-react";
import { useActionState, useId, useRef } from "react";

import { Button } from "@/components/ui/button";
import { signOut } from "./sign-out";

type AccountMenuProps = {
  firstName: string;
  lastName: string;
  email: string;
};

export function AccountMenu({ firstName, lastName, email }: AccountMenuProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [error, submitSignOut, isSigningOut] = useActionState(signOut, null);
  const identity = (
    <>
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-sm font-bold text-primary"
      >
        {Array.from(firstName)[0]?.toLocaleUpperCase("pt-BR")}
        {Array.from(lastName)[0]?.toLocaleUpperCase("pt-BR")}
      </span>
      <span className="min-w-0 text-left text-sm wrap-anywhere">
        <span className="block font-bold">
          {firstName} {lastName}
        </span>
        <span className="block text-muted-foreground">{email}</span>
      </span>
    </>
  );

  return (
    <>
      <button
        aria-haspopup="dialog"
        className="flex max-w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 hover:border-border hover:bg-catalog-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={() => dialog.current?.showModal()}
        type="button"
      >
        {identity}
        <ChevronRight
          aria-hidden="true"
          className="shrink-0 text-primary"
          size={16}
        />
      </button>
      <dialog
        aria-labelledby={titleId}
        className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-sm overflow-y-auto border-l border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-foreground/40"
        closedby="any"
        ref={dialog}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <h2
            className="font-(family-name:--font-display) text-2xl font-semibold tracking-tight"
            id={titleId}
          >
            Minha conta
          </h2>
          <button
            aria-label="Fechar menu da conta"
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            onClick={() => dialog.current?.close()}
            type="button"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>
        <div className="space-y-5 p-5 sm:p-6">
          <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-catalog-surface p-3">
            {identity}
          </div>
          <form action={submitSignOut} className="space-y-3">
            <Button
              disabled={isSigningOut}
              type="submit"
              className="w-full justify-start shadow-none"
            >
              <LogOut aria-hidden="true" size={18} />
              {isSigningOut ? "Saindo…" : "Sair da conta"}
            </Button>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      </dialog>
    </>
  );
}
