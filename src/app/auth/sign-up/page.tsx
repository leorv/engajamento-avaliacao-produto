import type { Metadata } from "next";

import { SignUpForm } from "@/features/sign-up/sign-up-form";
import styles from "./sign-up.module.css";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignUpPage() {
  return (
    <>
      <header className="mb-7 sm:mb-9">
        <h1 id="sign-up-title" className={styles.heading}>
          Crie sua conta
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Use seu e-mail para se cadastrar na plataforma.
        </p>
      </header>
      <SignUpForm />
    </>
  );
}
