import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";

import { Layers3 } from "lucide-react";
import type { ReactNode } from "react";

import styles from "./sign-up.module.css";

export default function SignUpLayout({ children }: { children: ReactNode }) {
  return (
    <main className={styles.shell}>
      <div className={styles.artwork}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}>
            <Layers3 aria-hidden="true" size={19} strokeWidth={1.75} />
          </span>
          <span>Engajamento de produto</span>
        </div>
      </div>
      <section aria-labelledby="sign-up-title" className={styles.content}>
        {children}
      </section>
    </main>
  );
}
