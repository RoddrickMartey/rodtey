import { useRef, useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { CameraIcon, TrashIcon, CheckIcon, XIcon } from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { uploadApi } from "@/api";
import { useAuthStore } from "@/store";
import type { UserProfile } from "@/types";

interface AvatarUploadProps {
  user: UserProfile;
}

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const OUTPUT_SIZE = 400; // crop to 400x400px
const QUALITY = 0.85; // 85% jpeg quality

// ─── Compress + crop canvas to base64 ───────────────────
function canvasToBase64(canvas: HTMLCanvasElement): string {
  // try at given quality, reduce if still too large
  let quality = QUALITY;
  let base64 = canvas.toDataURL("image/webp", quality);

  while (base64.length * 0.75 > MAX_SIZE_BYTES && quality > 0.1) {
    quality -= 0.1;
    base64 = canvas.toDataURL("image/webp", quality);
  }

  return base64;
}

// ─── Draw crop to canvas ─────────────────────────────────
function getCroppedCanvas(
  image: HTMLImageElement,
  crop: Crop,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;
  const ctx = canvas.getContext("2d")!;

  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    OUTPUT_SIZE,
    OUTPUT_SIZE,
  );

  return canvas;
}

export default function AvatarUpload({ user }: AvatarUploadProps) {
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [cropDialogOpen, setCropDialogOpen] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const { mutate: uploadAvatar, isPending } = useMutation({
    mutationFn: (base64: string) =>
      uploadApi.single({
        base64,
        type: "avatar",
        refId: user.id,
        altText: `${user.name} avatar`,
      }),
    onSuccess: (res) => {
      setUser({ ...user, avatar: res.data.data.url });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  const { mutate: deleteAvatar, isPending: isDeleting } = useMutation({
    mutationFn: () => uploadApi.delete(user.avatar!.id),
    onSuccess: () => {
      setUser({ ...user, avatar: null });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSizeError(null);

    // validate raw file size before even reading it
    if (file.size > MAX_SIZE_BYTES) {
      setSizeError("Image must be less than 5MB");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setRawSrc(reader.result as string);
      setCropDialogOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = ""; // reset so same file can be re-selected
  };

  // set initial centered square crop when image loads
  const onImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const { width, height } = e.currentTarget;
      const initialCrop = centerCrop(
        makeAspectCrop({ unit: "%", width: 90 }, 1, width, height),
        width,
        height,
      );
      setCrop(initialCrop);
    },
    [],
  );

  const handleCropConfirm = () => {
    const image = imgRef.current;
    if (!image || !crop) return;

    const canvas = getCroppedCanvas(image, crop);
    const base64 = canvasToBase64(canvas);

    // final size check after compression
    if (base64.length * 0.75 > MAX_SIZE_BYTES) {
      setSizeError(
        "Image is too large even after compression. Please use a smaller image.",
      );
      setCropDialogOpen(false);
      return;
    }

    setCropDialogOpen(false);
    setRawSrc(null);
    uploadAvatar(base64);
  };

  const handleCropCancel = () => {
    setCropDialogOpen(false);
    setRawSrc(null);
    setCrop(undefined);
  };

  const currentAvatar = user.avatar?.url ?? undefined;

  return (
    <div className="flex items-center gap-6">
      {/* ─── Avatar with hover overlay ──────────────── */}
      <div className="relative shrink-0">
        <Avatar className="w-20 h-20">
          <AvatarImage src={currentAvatar} alt={user.name} />
          <AvatarFallback className="text-xl font-bold bg-primary/10 text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>

        <button
          type="button"
          className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
          onClick={() => inputRef.current?.click()}
          disabled={isPending}
        >
          <CameraIcon className="w-6 h-6 text-white" weight="fill" />
        </button>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* ─── Info + actions ─────────────────────────── */}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{user.name}</p>
        <p className="text-xs text-muted-foreground">{user.email}</p>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-xs h-7"
            onClick={() => inputRef.current?.click()}
            disabled={isPending}
          >
            <CameraIcon className="w-3 h-3 mr-1" />
            {isPending ? "Uploading..." : "Change photo"}
          </Button>

          {user.avatar && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-xs h-7 text-destructive hover:text-destructive"
              onClick={() => deleteAvatar()}
              disabled={isDeleting}
            >
              <TrashIcon className="w-3 h-3 mr-1" />
              Remove
            </Button>
          )}
        </div>

        {sizeError ? (
          <p className="text-xs text-destructive">{sizeError}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            JPG, PNG or WebP. Max 5MB. Will be cropped to square.
          </p>
        )}
      </div>

      {/* ─── Crop dialog ────────────────────────────── */}
      <Dialog open={cropDialogOpen} onOpenChange={setCropDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Crop your photo</DialogTitle>
          </DialogHeader>

          {rawSrc && (
            <div className="flex justify-center">
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                aspect={1}
                circularCrop
                minWidth={50}
              >
                <img
                  ref={imgRef}
                  src={rawSrc}
                  alt="Crop preview"
                  onLoad={onImageLoad}
                  className="max-h-96 object-contain"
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
              onClick={handleCropCancel}
              className="gap-2"
            >
              <XIcon className="w-4 h-4" />
              Cancel
            </Button>
            <Button
              onClick={handleCropConfirm}
              disabled={!crop}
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
