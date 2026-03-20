export type UploadType =
  | "avatar"
  | "product"
  | "vendor_logo"
  | "vendor_banner"
  | "category";

export interface SingleUploadInput {
  base64: string;
  type: UploadType;
  refId: string;
  altText?: string;
}

export interface MultipleUploadInput {
  type: "product";
  refId: string;
  images: { base64: string; altText?: string }[];
}

export interface UploadedImage {
  id: string;
  url: string;
  publicId: string;
}
