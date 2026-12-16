import Image from "next/image";
import { ImageOff } from "lucide-react";
import type { ProductImage as ProductImageT } from "@/lib/types";

export function ProductImage({
  image,
  sizes,
  priority = false,
  className = "",
}: {
  image: ProductImageT | undefined;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative aspect-[4/3] overflow-hidden bg-surface ${className}`}>
      {image ? (
        <Image src={image.url} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-ink-muted">
          <ImageOff className="size-8" aria-hidden="true" />
          <span className="text-xs">Няма снимка</span>
        </div>
      )}
    </div>
  );
}
