"use client";

import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

type ProductImageProps = {
  src: string;
  alt: string;
  eager?: boolean;
  className?: string;
};

export function ProductImage({
  src,
  alt,
  eager = false,
  className,
}: ProductImageProps) {
  const [failedSource, setFailedSource] = useState<string>();

  return (
    <div className={cn("aspect-[4/3] overflow-hidden bg-white", className)}>
      {failedSource === src ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-sm text-muted-foreground">
          <ImageOff aria-hidden="true" size={23} strokeWidth={1.5} />
          <span>Imagem indisponível</span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          width={640}
          height={480}
          unoptimized
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-contain p-5 sm:p-7"
          onError={() => setFailedSource(src)}
        />
      )}
    </div>
  );
}
