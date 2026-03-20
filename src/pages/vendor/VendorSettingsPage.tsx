import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCallback, useEffect, useRef, useState } from "react";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  StorefrontIcon,
  CameraIcon,
  ImageIcon,
  TrashIcon,
  CheckIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
  FieldDescription,
} from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { vendorApi, uploadApi } from "@/api";
import { cropCompressConvert } from "@/utils/imageUtils";
import type { ApiError } from "@/types";
import axios from "axios";

const settingsSchema = z.object({
  storeName: z
    .string({ error: "Store name is required" })
    .min(2, "Store name must be at least 2 characters")
    .max(50, "Store name must be at most 50 characters")
    .trim(),
  description: z
    .string()
    .max(500, "Description must be at most 500 characters")
    .trim()
    .optional(),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export default function VendorSettingsPage() {
  const queryClient = useQueryClient();
  const logoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);
  const logoImgRef = useRef<HTMLImageElement>(null);
  const bannerImgRef = useRef<HTMLImageElement>(null);

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  const [logoRawSrc, setLogoRawSrc] = useState<string | null>(null);
  const [logoCrop, setLogoCrop] = useState<Crop>();
  const [logoCropDialogOpen, setLogoCropDialogOpen] = useState(false);

  const [bannerRawSrc, setBannerRawSrc] = useState<string | null>(null);
  const [bannerCrop, setBannerCrop] = useState<Crop>();
  const [bannerCropDialogOpen, setBannerCropDialogOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["vendor", "me"],
    queryFn: () => vendorApi.getMe(),
  });

  const vendor = data?.data.data;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { storeName: "", description: "" },
  });

  useEffect(() => {
    if (vendor) {
      reset({
        storeName: vendor.storeName,
        description: vendor.description ?? "",
      });
    }
  }, [vendor, reset]);

  const {
    mutate: updateStore,
    isPending: isSaving,
    isSuccess,
  } = useMutation({
    mutationFn: (data: SettingsForm) => vendorApi.update(data),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["vendor", "me"] }),
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as ApiError;
        if (data?.validationError && data.fields) {
          Object.entries(data.fields).forEach(([field, message]) => {
            setError(field as keyof SettingsForm, { message });
          });
        }
      }
    },
  });

  const { mutate: uploadLogo, isPending: isUploadingLogo } = useMutation({
    mutationFn: (base64: string) =>
      uploadApi.single({
        base64,
        type: "vendor_logo",
        refId: vendor!.id,
        altText: `${vendor!.storeName} logo`,
      }),
    onSuccess: () => {
      setLogoPreview(null);
      void queryClient.invalidateQueries({ queryKey: ["vendor", "me"] });
    },
  });

  const { mutate: uploadBanner, isPending: isUploadingBanner } = useMutation({
    mutationFn: (base64: string) =>
      uploadApi.single({
        base64,
        type: "vendor_banner",
        refId: vendor!.id,
        altText: `${vendor!.storeName} banner`,
      }),
    onSuccess: () => {
      setBannerPreview(null);
      void queryClient.invalidateQueries({ queryKey: ["vendor", "me"] });
    },
  });

  const { mutate: deleteLogo, isPending: isDeletingLogo } = useMutation({
    mutationFn: () => uploadApi.delete(vendor!.logo!.id),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["vendor", "me"] }),
  });

  const { mutate: deleteBanner, isPending: isDeletingBanner } = useMutation({
    mutationFn: () => uploadApi.delete(vendor!.banner!.id),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: ["vendor", "me"] }),
  });

  // ─── Logo ────────────────────────────────────────
  const handleLogoFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setLogoRawSrc(reader.result as string);
      setLogoCropDialogOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const onLogoImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const { width, height } = e.currentTarget;
      setLogoCrop(
        centerCrop(
          makeAspectCrop({ unit: "px", width: width * 0.9 }, 1, width, height),
          width,
          height,
        ),
      );
    },
    [],
  );

  const handleLogoCropConfirm = async () => {
    const img = logoImgRef.current;
    if (!img || !logoCrop) return;
    console.log("Logo Image", logoCrop);
    const base64 = await cropCompressConvert(img, logoCrop, 400, 400);
    setLogoPreview(base64);
    uploadLogo(base64);
    setLogoCropDialogOpen(false);
    setLogoRawSrc(null);
  };

  const handleLogoCropCancel = () => {
    setLogoCropDialogOpen(false);
    setLogoRawSrc(null);
    setLogoCrop(undefined);
  };

  // ─── Banner ──────────────────────────────────────
  const handleBannerFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setBannerRawSrc(reader.result as string);
      setBannerCropDialogOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const onBannerImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const { width, height } = e.currentTarget;
      setBannerCrop(
        centerCrop(
          makeAspectCrop({ unit: "px", width: width * 0.9 }, 3, width, height),
          width,
          height,
        ),
      );
    },
    [],
  );

  const handleBannerCropConfirm = async () => {
    const img = bannerImgRef.current;
    if (!img || !bannerCrop) return;
    // 3:1 rectangle output
    console.log("Banner Image", bannerCrop);

    const base64 = await cropCompressConvert(img, bannerCrop, 1200, 400);
    setBannerPreview(base64);
    uploadBanner(base64);
    setBannerCropDialogOpen(false);
    setBannerRawSrc(null);
  };

  const handleBannerCropCancel = () => {
    setBannerCropDialogOpen(false);
    setBannerRawSrc(null);
    setBannerCrop(undefined);
  };

  if (isLoading || !vendor) {
    return (
      <div className="p-6 lg:p-8 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Store settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage your store profile and branding
        </p>
      </div>

      {/* ─── Banner ─────────────────────────────────── */}
      <div className="border border-border bg-card">
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-primary" weight="duotone" />
            <h2 className="font-semibold text-sm">Store banner</h2>
          </div>
        </div>
        <div className="p-5">
          <div className="relative h-40 bg-muted border border-border overflow-hidden">
            {bannerPreview || vendor.banner?.url ? (
              <img
                src={bannerPreview ?? vendor.banner?.url}
                alt="Store banner"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-xs text-muted-foreground">No banner yet</p>
              </div>
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <Button
                size="sm"
                variant="secondary"
                className="gap-1 text-xs"
                onClick={() => bannerRef.current?.click()}
                disabled={isUploadingBanner}
              >
                <CameraIcon className="w-3.5 h-3.5" />
                {isUploadingBanner ? "Uploading..." : "Change"}
              </Button>
              {vendor.banner && (
                <Button
                  size="sm"
                  variant="destructive"
                  className="gap-1 text-xs"
                  onClick={() => deleteBanner()}
                  disabled={isDeletingBanner}
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  Remove
                </Button>
              )}
            </div>
          </div>
          <input
            ref={bannerRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleBannerFile(file);
              e.target.value = "";
            }}
          />
          <p className="text-xs text-muted-foreground mt-2">
            Recommended: 1200×400px. Will be cropped and compressed.
          </p>
        </div>
      </div>

      {/* ─── Logo ───────────────────────────────────── */}
      <div className="border border-border bg-card">
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <StorefrontIcon className="w-4 h-4 text-primary" weight="duotone" />
            <h2 className="font-semibold text-sm">Store logo</h2>
          </div>
        </div>
        <div className="p-5 flex items-center gap-5">
          <div className="relative w-20 h-20 bg-muted border border-border overflow-hidden shrink-0">
            {logoPreview || vendor.logo?.url ? (
              <img
                src={logoPreview ?? vendor.logo?.url}
                alt="Store logo"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <StorefrontIcon
                  className="w-8 h-8 text-muted-foreground/30"
                  weight="duotone"
                />
              </div>
            )}
            <button
              type="button"
              className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
              onClick={() => logoRef.current?.click()}
              disabled={isUploadingLogo}
            >
              <CameraIcon className="w-5 h-5 text-white" weight="fill" />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs h-7 gap-1"
                onClick={() => logoRef.current?.click()}
                disabled={isUploadingLogo}
              >
                <CameraIcon className="w-3 h-3" />
                {isUploadingLogo ? "Uploading..." : "Change logo"}
              </Button>
              {vendor.logo && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-xs h-7 text-destructive hover:text-destructive gap-1"
                  onClick={() => deleteLogo()}
                  disabled={isDeletingLogo}
                >
                  <TrashIcon className="w-3 h-3" />
                  Remove
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Square crop will be applied. JPG, PNG or WebP.
            </p>
          </div>

          <input
            ref={logoRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleLogoFile(file);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {/* ─── Store details form ──────────────────────── */}
      <div className="border border-border bg-card">
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <StorefrontIcon className="w-4 h-4 text-primary" weight="duotone" />
            <h2 className="font-semibold text-sm">Store details</h2>
          </div>
        </div>
        <div className="p-5">
          <form onSubmit={handleSubmit((data) => updateStore(data))}>
            <FieldGroup className="gap-4">
              <Field data-invalid={!!errors.storeName}>
                <FieldLabel htmlFor="storeName">Store name</FieldLabel>
                <Input
                  id="storeName"
                  aria-invalid={!!errors.storeName}
                  {...register("storeName")}
                />
                <FieldError errors={[errors.storeName]} />
              </Field>

              <Field data-invalid={!!errors.description}>
                <FieldLabel htmlFor="description">
                  Description{" "}
                  <span className="text-muted-foreground font-normal text-xs">
                    (optional)
                  </span>
                </FieldLabel>
                <Textarea
                  id="description"
                  rows={4}
                  placeholder="Tell buyers what you sell..."
                  aria-invalid={!!errors.description}
                  {...register("description")}
                />
                <FieldDescription>Max 500 characters.</FieldDescription>
                <FieldError errors={[errors.description]} />
              </Field>

              <div className="flex items-center gap-3">
                <Button type="submit" disabled={isSaving || !isDirty} size="sm">
                  {isSaving ? "Saving..." : "Save changes"}
                </Button>
                {isSuccess && (
                  <span className="text-sm text-emerald-600 font-medium">
                    Saved successfully
                  </span>
                )}
              </div>
            </FieldGroup>
          </form>
        </div>
      </div>

      {/* ─── Logo crop dialog ────────────────────────── */}
      <Dialog
        open={logoCropDialogOpen}
        onOpenChange={(o) => !o && handleLogoCropCancel()}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crop your logo</DialogTitle>
          </DialogHeader>
          {logoRawSrc && (
            <div className="flex justify-center">
              <ReactCrop
                crop={logoCrop}
                onChange={(_, c) => setLogoCrop(c)}
                aspect={1}
                circularCrop
                minWidth={50}
              >
                <img
                  ref={logoImgRef}
                  src={logoRawSrc}
                  alt="Logo crop preview"
                  onLoad={onLogoImageLoad}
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
            Drag to reposition · Resize handles to adjust
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleLogoCropCancel}
              className="gap-2"
            >
              <XIcon className="w-4 h-4" />
              Cancel
            </Button>
            <Button
              onClick={() => handleLogoCropConfirm()}
              disabled={!logoCrop}
              className="gap-2"
            >
              <CheckIcon className="w-4 h-4" />
              Apply crop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ─── Banner crop dialog ──────────────────────── */}
      <Dialog
        open={bannerCropDialogOpen}
        onOpenChange={(o) => !o && handleBannerCropCancel()}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Crop your banner</DialogTitle>
          </DialogHeader>
          {bannerRawSrc && (
            <div className="flex justify-center">
              <ReactCrop
                crop={bannerCrop}
                onChange={(_, c) => setBannerCrop(c)}
                aspect={3}
                minWidth={100}
              >
                <img
                  ref={bannerImgRef}
                  src={bannerRawSrc}
                  alt="Banner crop preview"
                  onLoad={onBannerImageLoad}
                  style={{
                    maxHeight: "320px",
                    maxWidth: "100%",
                    display: "block",
                  }}
                />
              </ReactCrop>
            </div>
          )}
          <p className="text-xs text-center text-muted-foreground">
            3:1 aspect ratio · Drag to reposition · Resize handles to adjust
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleBannerCropCancel}
              className="gap-2"
            >
              <XIcon className="w-4 h-4" />
              Cancel
            </Button>
            <Button
              onClick={() => handleBannerCropConfirm()}
              disabled={!bannerCrop}
              className="gap-2"
            >
              <CheckIcon className="w-4 h-4" />
              Apply crop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
