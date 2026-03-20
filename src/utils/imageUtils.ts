import imageCompression from "browser-image-compression";

export const cropCompressConvert = async (
  image: HTMLImageElement,
  crop: { x: number; y: number; width: number; height: number; unit?: string },
  outputWidth: number,
  outputHeight: number,
): Promise<string> => {
  // 1. CROP — draw to canvas
  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const ctx = canvas.getContext("2d")!;

  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;

  const x = crop.unit === "%" ? (crop.x / 100) * image.width : crop.x;
  const y = crop.unit === "%" ? (crop.y / 100) * image.height : crop.y;
  const w = crop.unit === "%" ? (crop.width / 100) * image.width : crop.width;
  const h =
    crop.unit === "%" ? (crop.height / 100) * image.height : crop.height;

  ctx.drawImage(
    image,
    x * scaleX,
    y * scaleY,
    w * scaleX,
    h * scaleY,
    0,
    0,
    outputWidth,
    outputHeight,
  );

  // 2. CONVERT canvas → Blob
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas to blob failed"))),
      "image/webp",
      0.92,
    ),
  );

  // 3. COMPRESS — browser-image-compression handles the heavy lifting
  const compressed = await imageCompression(blob as File, {
    maxSizeMB: 0.5, // max 500KB
    maxWidthOrHeight: outputWidth,
    useWebWorker: true,
    fileType: "image/webp",
  });

  // 4. CONVERT compressed blob → base64
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(compressed);
  });
};
