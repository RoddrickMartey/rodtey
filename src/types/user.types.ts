import type { User } from "./auth.types";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "USER" | "VENDOR" | "ADMIN";
  createdAt: string;
  avatar: { id: string; url: string; publicId: string } | null;
  vendor: {
    id: string;
    storeName: string;
    status: "PENDING" | "APPROVED" | "SUSPENDED";
    logo: { url: string } | null;
  } | null;
  _count: { orders: number; reviews: number };
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export type { User };
