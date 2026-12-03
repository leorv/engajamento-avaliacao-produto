"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { type FeedbackInput, feedbackSchema } from "./schema";

const scores = [1, 2, 3, 4, 5] as const;

export function FeedbackForm({ productId }: { productId: string }) {
  const router = useRouter();
  const submitting = useRef(false);
  const [published, setPublished] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackInput>({
    defaultValues: { score: 0, comment: "" },
    resolver: zodResolver(feedbackSchema),
  });

  async function submit(input: FeedbackInput) {
    if (submitting.current) return;
    submitting.current = true;
    setPublished(false);

    try {
      const response = await fetch(
        `/api/v1/products/${encodeURIComponent(productId)}/feedback`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        },
      );

      if (response.status === 201) {
        reset();
        setPublished(true);
        router.refresh();
        return;
      }

      if (response.status === 401) {
        setSessionExpired(true);
        return;
      }

      if (response.status === 404) {
        setError("root", { message: "Este produto não está mais disponível." });
        return;
      }

      if (response.status === 400) {
        setError("root", { message: "Confira os dados da avaliação." });
        return;
      }
    } catch {
      setError("root", {
        message: "Confira sua conexão e tente publicar novamente.",
      });
      return;
    } finally {
      submitting.current = false;
    }

    setError("root", {
      message: "Não foi possível publicar sua avaliação. Tente novamente.",
    });
  }

  return (
    <form
      className="space-y-5"
      method="post"
      noValidate
      onSubmit={handleSubmit(submit)}
    >
      <fieldset
        aria-describedby={errors.score ? "feedback-score-error" : undefined}
        className="min-w-0"
        disabled={isSubmitting}
      >
        <legend className="mb-2 text-sm font-semibold">Nota</legend>
        <Controller
          control={control}
          name="score"
          render={({ field }) => (
            <div className="grid max-w-72 grid-cols-5 gap-2">
              {scores.map((score) => (
                <label key={score}>
                  <input
                    aria-invalid={Boolean(errors.score)}
                    aria-label={`${score} de 5`}
                    checked={field.value === score}
                    className="peer sr-only"
                    name={field.name}
                    onBlur={field.onBlur}
                    onChange={() => field.onChange(score)}
                    ref={score === scores[0] ? field.ref : undefined}
                    type="radio"
                    value={score}
                  />
                  <span className="grid min-h-12 cursor-pointer place-items-center rounded-md border border-input text-base font-semibold hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-65">
                    {score}
                  </span>
                </label>
              ))}
            </div>
          )}
        />
        {errors.score && (
          <p
            className="mt-2 text-sm text-destructive"
            id="feedback-score-error"
          >
            {errors.score.message}
          </p>
        )}
      </fieldset>

      <div>
        <label
          className="mb-2 block text-sm font-semibold"
          htmlFor="feedback-comment"
        >
          Comentário
        </label>
        <textarea
          aria-describedby={
            errors.comment ? "feedback-comment-error" : undefined
          }
          aria-invalid={Boolean(errors.comment)}
          className="min-h-28 w-full resize-y rounded-lg border border-input bg-background px-3.5 py-3 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/35 disabled:opacity-60 aria-invalid:border-destructive"
          disabled={isSubmitting}
          id="feedback-comment"
          required
          rows={4}
          {...register("comment")}
        />
        {errors.comment && (
          <p
            className="mt-1 text-sm text-destructive"
            id="feedback-comment-error"
          >
            {errors.comment.message}
          </p>
        )}
      </div>

      {errors.root?.message && (
        <p className="text-sm font-medium text-destructive" role="alert">
          {errors.root.message}
        </p>
      )}
      {sessionExpired && (
        <p className="text-sm font-medium text-destructive" role="alert">
          Sua sessão expirou.{" "}
          <Link
            className="underline underline-offset-2 focus-visible:outline-2"
            href="/auth/sign-in"
          >
            Entrar para avaliar
          </Link>
        </p>
      )}

      <Button disabled={isSubmitting || sessionExpired} type="submit">
        {isSubmitting ? "Publicando…" : "Publicar avaliação"}
      </Button>
      <p className="text-sm font-semibold text-primary" role="status">
        {published ? "Avaliação publicada." : null}
      </p>
    </form>
  );
}
