import { Layers3 } from "lucide-react";
import Link from "next/link";

export function ProductBrand() {
  return (
    <Link
      href="/"
      className="inline-flex min-w-0 items-center gap-2.5 rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Layers3 aria-hidden="true" size={19} strokeWidth={1.75} />
      </span>
      <span>Engajamento de produto</span>
    </Link>
  );
}
