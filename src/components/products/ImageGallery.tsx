import { useState } from "react";
import { cn } from "@/lib/utils";
import { ShoppingBagIcon } from "@phosphor-icons/react";
import type { ProductImage } from "@/types";

interface ImageGalleryProps {
  images: ProductImage[];
  productName: string;
}

export default function ImageGallery({
  images,
  productName,
}: ImageGalleryProps) {
  const [selected, setSelected] = useState(0);

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-muted flex items-center justify-center">
        <ShoppingBagIcon
          className="w-20 h-20 text-primary/20"
          weight="duotone"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div className="aspect-square overflow-hidden bg-muted">
        <img
          src={images[selected].url}
          alt={productName}
          className="w-full h-full object-cover transition-opacity duration-200"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              onClick={() => setSelected(i)}
              className={cn(
                "w-16 h-16 overflow-hidden shrink-0 border-2 transition-all duration-150",
                i === selected
                  ? "border-primary"
                  : "border-border hover:border-muted-foreground/40",
              )}
            >
              <img
                src={img.url}
                alt={`${productName} view ${i + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
