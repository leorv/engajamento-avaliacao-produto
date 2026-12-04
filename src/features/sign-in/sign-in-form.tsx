"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type SignInInput, signInSchema } from "./schema";

export function SignInForm() {
  const submitting = useRef(false);
  const [redirecting, setRedirecting] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema) });

  async function submit(input: SignInInput) {
    if (submitting.current) return;
    submitting.current = true;

    let message = "Não foi possível entrar. Tente novamente.";

    try {
      const response = await fetch("/api/v1/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      if (response.status === 200) {
        setRedirecting(true);
        window.location.replace("/");
        return;
      }

      if (response.status === 400) {
        message = "Confira os dados informados e tente novamente.";
      }
      if (response.status === 401) {
        message = "E-mail ou senha inválidos.";
      }
    } catch {
      message = "Confira sua conexão e tente novamente.";
    }

    submitting.current = false;
    setError("root", { message });
  }

  const busy = isSubmitting || redirecting;

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(submit)}
      className="space-y-5"
    >
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <div>
          <label
            className="mb-1.5 block text-sm font-semibold"
            htmlFor="sign-in-email"
          >
            E-mail
          </label>
          <Input
            id="sign-in-email"
            type="email"
            autoComplete="username"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "sign-in-email-error" : undefined}
            {...register("email")}
          />
          {errors.email?.message && (
            <p
              id="sign-in-email-error"
              className="mt-1.5 text-sm text-destructive"
            >
              {errors.email.message}
            </p>
          )}
        </div>
        <div>
          <label
            className="mb-1.5 block text-sm font-semibold"
            htmlFor="sign-in-password"
          >
            Senha
          </label>
          <div className="relative">
            <Input
              id="sign-in-password"
              type={passwordVisible ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              spellCheck={false}
              required
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "sign-in-password-error" : undefined
              }
              className="pr-14"
              {...register("password")}
            />
            <button
              aria-controls="sign-in-password"
              aria-label={passwordVisible ? "Ocultar senha" : "Mostrar senha"}
              className="absolute inset-y-0.5 right-0.5 grid w-11 cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
              onClick={() => setPasswordVisible((visible) => !visible)}
              type="button"
            >
              {passwordVisible ? (
                <EyeOff aria-hidden="true" size={19} />
              ) : (
                <Eye aria-hidden="true" size={19} />
              )}
            </button>
          </div>
          {errors.password?.message && (
            <p
              id="sign-in-password-error"
              className="mt-1.5 text-sm text-destructive"
            >
              {errors.password.message}
            </p>
          )}
        </div>
      </fieldset>
      {errors.root?.message && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 shrink-0"
            size={16}
          />
          {errors.root.message}
        </div>
      )}
      <Button disabled={busy} type="submit" className="w-full text-base">
        {busy && (
          <LoaderCircle
            aria-hidden="true"
            className="motion-safe:animate-spin"
            size={17}
          />
        )}
        {busy ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
