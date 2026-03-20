import { useCallback, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  ArrowLeftIcon,
  PlusIcon,
  TrashIcon,
  ShoppingBagIcon,
  ImageIcon,
  CheckIcon,
  XIcon,
  StarIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DialogContent as AlertContent,
  DialogFooter as AlertFooter,
  DialogHeader as AlertHeader,
  DialogTitle as AlertTitle,
  DialogDescription as AlertDescription,
  Dialog as AlertDialog,
} from "@/components/ui/dialog";
import { productApi, uploadApi } from "@/api";
import { cropCompressConvert } from "@/utils/imageUtils";

const MAX_IMAGES = 5;

export default function VendorProductImagesPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => productApi.getBySlug(slug!),
    enabled: !!slug,
  });

  const product = data?.data.data;

  const { mutate: uploadImage, isPending: isUploading } = useMutation({
    mutationFn: (base64: string) =>
      uploadApi.single({
        base64,
        type: "product",
        refId: product!.id,
        altText: product!.name,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product", slug] });
      void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
      setError(null);
    },
    onError: () => setError("Failed to upload image. Please try again."),
  });

  const { mutate: deleteImage, isPending: isDeleting } = useMutation({
    mutationFn: (imageId: string) => uploadApi.delete(imageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product", slug] });
      void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
      setDeleteTarget(null);
    },
    onError: () => setError("Failed to delete image."),
  });

  // ─── File select → open crop dialog ─────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if ((product?.images.length ?? 0) >= MAX_IMAGES) {
      setError(`Maximum ${MAX_IMAGES} images allowed.`);
      e.target.value = "";
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setRawSrc(reader.result as string);
      setCropDialogOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // ─── Set initial crop when image loads ──────────
  // ─── Set initial crop when image loads ──────────
  const onImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const { width, height } = e.currentTarget;
      setCrop(
        centerCrop(
          makeAspectCrop({ unit: "px", width: width * 0.9 }, 1, width, height),
          width,
          height,
        ),
      );
    },
    [],
  );

  // ─── Crop confirm → compress → upload ───────────
  const handleCropConfirm = async () => {
    const img = imgRef.current;
    if (!img || !crop) return;
    console.log("Product Image", crop);

    const result = await cropCompressConvert(img, crop, 800, 800);
    setCropDialogOpen(false);
    setRawSrc(null);
    setCrop(undefined);
    uploadImage(result);
  };

  const handleCropCancel = () => {
    setCropDialogOpen(false);
    setRawSrc(null);
    setCrop(undefined);
  };

  if (isLoading || !product) {
    return (
      <div className="p-6 lg:p-8 space-y-4 max-w-3xl">
        <div className="h-8 bg-muted animate-pulse w-48" />
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="aspect-square bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const canAddMore = product.images.length < MAX_IMAGES;

  return (
    <div className="p-6 lg:p-8 max-w-3xl space-y-6">
      {/* ─── Header ─────────────────────────────────── */}
      <div>
        <Link
          to="/vendor/products"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to products
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Product images</h1>
        <p className="text-muted-foreground mt-1 text-sm">{product.name}</p>
      </div>

      {/* ─── Images grid ────────────────────────────── */}
      <div className="border border-border bg-card">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-primary" weight="duotone" />
            <h2 className="font-semibold text-sm">
              Images
              <span className="text-muted-foreground font-normal ml-2">
                ({product.images.length}/{MAX_IMAGES})
              </span>
            </h2>
          </div>
          {canAddMore && (
            <Button
              size="sm"
              className="gap-2"
              onClick={() => fileRef.current?.click()}
              disabled={isUploading}
            >
              <PlusIcon className="w-4 h-4" weight="bold" />
              {isUploading ? "Uploading..." : "Add image"}
            </Button>
          )}
        </div>

        <div className="p-5">
          {product.images.length === 0 ? (
            <div className="border border-dashed border-border py-16 text-center">
              <ShoppingBagIcon
                className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4"
                weight="duotone"
              />
              <p className="text-sm font-medium text-muted-foreground">
                No images yet
              </p>
              <p className="text-xs text-muted-foreground mt-1 mb-4">
                Add up to {MAX_IMAGES} images for this product
              </p>
              <Button
                size="sm"
                className="gap-2"
                onClick={() => fileRef.current?.click()}
                disabled={isUploading}
              >
                <PlusIcon className="w-4 h-4" weight="bold" />
                Add first image
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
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

                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button
                      size="icon"
                      variant="destructive"
                      className="w-9 h-9"
                      disabled={isDeleting}
                      onClick={() => setDeleteTarget(img.id)}
                    >
                      <TrashIcon className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Main badge */}
                  {i === 0 && (
                    <div className="absolute top-2 left-2 flex items-center gap-1 bg-primary text-primary-foreground text-xs px-2 py-0.5 font-medium">
                      <StarIcon className="w-3 h-3" weight="fill" />
                      Main
                    </div>
                  )}

                  {/* Image number */}
                  <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-1.5 py-0.5">
                    {i + 1}
                  </div>
                </div>
              ))}

              {/* Add more slot */}
              {canAddMore && (
                <button
                  type="button"
                  className="aspect-square border border-dashed border-border bg-muted/30 hover:bg-muted hover:border-primary transition-colors flex flex-col items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => fileRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <div className="w-7 h-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <PlusIcon className="w-7 h-7 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">
                        Add image
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {error && <p className="text-xs text-destructive mt-3">{error}</p>}
        </div>
      </div>

      {/* ─── Tips ───────────────────────────────────── */}
      <div className="border border-border bg-card p-5 space-y-2">
        <p className="text-sm font-semibold">Image tips</p>
        <ul className="text-xs text-muted-foreground space-y-1.5">
          <li className="flex items-start gap-2">
            <StarIcon
              className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5"
              weight="fill"
            />
            The first image is your main product photo — it appears in search
            results and listings.
          </li>
          <li className="flex items-start gap-2">
            <StarIcon
              className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5"
              weight="fill"
            />
            Use square images for best results. All images are cropped to a
            square.
          </li>
          <li className="flex items-start gap-2">
            <StarIcon
              className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5"
              weight="fill"
            />
            Images are automatically compressed and converted to WebP.
          </li>
          <li className="flex items-start gap-2">
            <StarIcon
              className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5"
              weight="fill"
            />
            Add up to {MAX_IMAGES} images to show different angles or details.
          </li>
        </ul>
      </div>

      {/* ─── Back button ────────────────────────────── */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => navigate("/vendor/products")}
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to products
        </Button>
      </div>

      {/* hidden file input */}
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* ─── Crop dialog ────────────────────────────── */}
      <Dialog
        open={cropDialogOpen}
        onOpenChange={(o) => !o && handleCropCancel()}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crop image</DialogTitle>
          </DialogHeader>

          {rawSrc && (
            <div className="flex justify-center">
              <ReactCrop
                crop={crop}
                onChange={(_, c) => setCrop(c)}
                aspect={1}
                minWidth={50}
              >
                <img
                  ref={imgRef}
                  src={rawSrc}
                  alt="Crop preview"
                  onLoad={onImageLoad}
                  style={{
                    maxHeight: "384px",
                    maxWidth: "100%",
                    display: "block",
                  }}
                />
              </ReactCrop>
            </div>
          )}

          <p className="text-xs text-center text-muted-foreground">
            Drag to reposition · Resize handles to adjust · Square crop applied
          </p>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCropCancel}
              className="gap-2"
            >
              <XIcon className="w-4 h-4" />
              Cancel
            </Button>
            <Button
              onClick={() => handleCropConfirm()}
              disabled={!crop || isUploading}
              className="gap-2"
            >
              <CheckIcon className="w-4 h-4" />
              Upload image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Delete confirmation ─────────────────────── */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertContent>
          <AlertHeader>
            <AlertTitle>Delete this image?</AlertTitle>
            <AlertDescription>
              This will permanently remove the image. This cannot be undone.
            </AlertDescription>
          </AlertHeader>
          <AlertFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={() => deleteTarget && deleteImage(deleteTarget)}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </AlertFooter>
        </AlertContent>
      </AlertDialog>
    </div>
  );
}
