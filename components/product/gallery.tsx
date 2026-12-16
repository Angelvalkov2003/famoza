"use client";

import { useState } from "react";
import { ProductImage } from "@/components/catalog/product-image";
import type { ProductImage as ProductImageT } from "@/lib/types";

export function Gallery({ images, name }: { images: ProductImageT[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="space-y-3">
      <ProductImage image={current} sizes="(min-width: 1024px) 50vw, 100vw" priority className="border border-line" />
      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2" aria-label={`Снимки на ${name}`}>
          {images.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Снимка ${i + 1} от ${images.length}`}
                aria-current={i === active}
                className={`block w-full border-2 ${i === active ? "border-accent" : "border-transparent hover:border-line-strong"}`}
              >
                <ProductImage image={img} sizes="120px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
