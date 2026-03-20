import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  PlusIcon,
  TrashIcon,
  ShoppingBagIcon,
  ImageIcon,
} from "@phosphor-icons/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { uploadApi } from "@/api";
import { compressImage } from "@/utils/imageUtils";
import type { ProductListItem } from "@/types";

interface ProductImagesModalProps {
  open: boolean;
  onClose: () => void;
  product: ProductListItem;
}

const MAX_IMAGES = 5;

export default function ProductImagesModal({
  open,
  onClose,
  product,
}: ProductImagesModalProps) {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { mutate: deleteImage, isPending: isDeleting } = useMutation({
    mutationFn: (imageId: string) => uploadApi.delete(imageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
    },
  });

  const { mutate: uploadImage } = useMutation({
    mutationFn: (base64: string) =>
      uploadApi.single({
        base64,
        type: "product",
        refId: product.id,
        altText: product.name,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
      setUploading(false);
    },
    onError: () => {
      setError("Failed to upload image. Please try again.");
      setUploading(false);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const remaining = MAX_IMAGES - product.images.length;
    if (remaining <= 0) {
      setError(`Maximum ${MAX_IMAGES} images allowed.`);
      e.target.value = "";
      return;
    }

    setError(null);
    setUploading(true);

    const file = files[0];
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const compressed = await compressImage(
          reader.result as string,
          800,
          800,
        );
        uploadImage(compressed);
      } catch {
        setError("Failed to process image.");
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const canAddMore = product.images.length < MAX_IMAGES;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Product images — {product.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* ─── Images grid ──────────────────────── */}
          <div className="grid grid-cols-3 gap-3">
            {product.images.map((img, i) => (
              <div
                key={img.id}
                className="relative aspect-square bg-muted border border-border overflow-hidden group"
              >
                <img
                  src={img.url}
                  alt={`${product.name} ${i + 1}`}
                  className="w-full h-full object-cover"
                />
                {/* Delete overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    size="icon"
                    variant="destructive"
                    className="w-8 h-8"
                    disabled={isDeleting}
                    onClick={() => deleteImage(img.id)}
                  >
                    <TrashIcon className="w-4 h-4" />
                  </Button>
                </div>
                {/* Primary badge */}
                {i === 0 && (
                  <span className="absolute top-1 left-1 text-xs bg-primary text-primary-foreground px-1.5 py-0.5 font-medium">
                    Main
                  </span>
                )}
              </div>
            ))}

            {/* Add image slot */}
            {canAddMore && (
              <button
                type="button"
                className="aspect-square border border-dashed border-border bg-muted/50 hover:bg-muted hover:border-primary transition-colors flex flex-col items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <PlusIcon className="w-6 h-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      Add image
                    </span>
                  </>
                )}
              </button>
            )}

            {/* Empty state */}
            {product.images.length === 0 && !canAddMore && (
              <div className="col-span-3 py-8 flex flex-col items-center gap-2 text-center">
                <ShoppingBagIcon
                  className="w-10 h-10 text-muted-foreground/30"
                  weight="duotone"
                />
                <p className="text-sm text-muted-foreground">No images yet</p>
              </div>
            )}
          </div>

          {/* ─── Error ────────────────────────────── */}
          {error && <p className="text-xs text-destructive">{error}</p>}

          {/* ─── Info ─────────────────────────────── */}
          <div className="flex items-start gap-2 p-3 bg-muted/50 border border-border">
            <ImageIcon
              className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5"
              weight="duotone"
            />
            <div className="text-xs text-muted-foreground space-y-0.5">
              <p>Maximum {MAX_IMAGES} images per product.</p>
              <p>First image is used as the main product photo.</p>
              <p>JPG, PNG or WebP. Images are compressed automatically.</p>
            </div>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">
              {product.images.length} / {MAX_IMAGES} images
            </p>
            <Button variant="outline" size="sm" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
