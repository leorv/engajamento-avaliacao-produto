import { Check } from "lucide-react";
import type { Metadata } from "next";

import styles from "../sign-up.module.css";

export const metadata: Metadata = { title: "Conta criada" };

export default function SignUpSuccessPage() {
  return (
    <>
      <span className="mb-6 grid size-14 place-items-center rounded-2xl bg-muted text-primary">
        <Check aria-hidden="true" size={26} strokeWidth={2.25} />
      </span>
      <h1 id="sign-up-title" className={styles.heading}>
        Conta criada
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
        Seu cadastro foi concluído com sucesso.
      </p>
    </>
  );
}
