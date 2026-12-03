"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
} from "@tanstack/react-query";
import { CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { type ComponentProps, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type SignUpInput, signUpSchema } from "./schema";

const fields: ReadonlyArray<{
  name: keyof SignUpInput;
  label: string;
  autoComplete: string;
  type?: "email" | "password";
}> = [
  { name: "firstName", label: "Primeiro nome", autoComplete: "given-name" },
  { name: "lastName", label: "Sobrenome", autoComplete: "family-name" },
  { name: "email", label: "E-mail", autoComplete: "email", type: "email" },
  {
    name: "password",
    label: "Senha",
    autoComplete: "new-password",
    type: "password",
  },
  {
    name: "confirmPassword",
    label: "Confirme a senha",
    autoComplete: "new-password",
    type: "password",
  },
];

function PasswordInput({
  confirmation,
  ...props
}: ComponentProps<typeof Input> & { confirmation: boolean }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  const action = visible ? "Ocultar" : "Mostrar";
  const field = confirmation ? "confirmação da senha" : "senha";

  return (
    <div className="relative">
      <Input
        {...props}
        type={visible ? "text" : "password"}
        className="pr-12"
      />
      <button
        type="button"
        aria-label={`${action} ${field}`}
        aria-controls={props.id}
        onClick={() => setVisible(!visible)}
        className="absolute inset-y-0 right-0 grid w-12 cursor-pointer place-items-center rounded-r-lg text-muted-foreground hover:text-primary focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed"
      >
        <Icon aria-hidden="true" size={18} />
      </button>
    </div>
  );
}

async function createAccount(input: SignUpInput) {
  const response = await fetch("/api/v1/sign-up", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  return response.status;
}

function SignUpFields() {
  const router = useRouter();
  const { mutateAsync, reset } = useMutation({
    mutationFn: createAccount,
    retry: false,
    gcTime: 0,
  });
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({ resolver: zodResolver(signUpSchema) });
  const [created, setCreated] = useState(false);

  async function submit(input: SignUpInput) {
    let message = "Não foi possível criar sua conta. Tente novamente.";

    try {
      const status = await mutateAsync(input);

      if (status === 201) {
        setCreated(true);
        router.replace("/auth/sign-up/success");
        return;
      }

      if (status === 409) message = "Já existe uma conta com este e-mail.";
      if (status === 400)
        message = "Confira os dados informados e tente novamente.";
    } catch {
      message =
        "Não foi possível conectar. Confira sua conexão e tente novamente.";
    } finally {
      reset();
    }

    setError("root", { message });
  }

  const busy = isSubmitting || created;

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(submit)}
      className="space-y-6"
    >
      <fieldset
        disabled={busy}
        className="grid min-w-0 grid-cols-1 gap-x-3.5 gap-y-4 sm:grid-cols-2 sm:gap-y-5"
      >
        {fields.map(({ name, label, autoComplete, type }) => {
          const error = errors[name]?.message;
          const description = error
            ? `${name}-error`
            : name === "password"
              ? "password-hint"
              : undefined;
          const inputProps = {
            id: name,
            autoComplete,
            required: true,
            "aria-invalid": Boolean(error),
            "aria-describedby": description,
            ...register(name),
          };

          return (
            <div
              key={name}
              className={
                name === "email" || type === "password"
                  ? "sm:col-span-2"
                  : undefined
              }
            >
              <label
                htmlFor={name}
                className="mb-1.5 block text-sm font-semibold"
              >
                {label}
              </label>
              {type === "password" ? (
                <PasswordInput
                  {...inputProps}
                  confirmation={name === "confirmPassword"}
                />
              ) : (
                <Input {...inputProps} type={type} />
              )}
              {error ? (
                <p
                  id={`${name}-error`}
                  className="mt-1.5 text-sm text-destructive"
                >
                  {error}
                </p>
              ) : name === "password" ? (
                <p
                  id="password-hint"
                  className="mt-1.5 text-sm text-muted-foreground"
                >
                  Mínimo de 8 caracteres.
                </p>
              ) : null}
            </div>
          );
        })}
      </fieldset>
      {errors.root?.message && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-destructive"
        >
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 shrink-0"
            size={16}
          />
          <span>{errors.root.message}</span>
        </div>
      )}
      <Button
        type="submit"
        className="h-[3.25rem] w-full text-base"
        disabled={busy}
      >
        {busy && (
          <LoaderCircle
            aria-hidden="true"
            className="motion-safe:animate-spin"
            size={17}
          />
        )}
        {busy ? "Criando conta…" : "Criar conta"}
      </Button>
    </form>
  );
}

export function SignUpForm() {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <SignUpFields />
    </QueryClientProvider>
  );
}
