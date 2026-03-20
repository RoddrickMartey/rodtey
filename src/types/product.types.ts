export interface ProductImage {
  id: string;
  url: string;
  publicId?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  stock: number;
  isActive: boolean;
  createdAt: string;
  images: ProductImage[];
  category: { id: string; name: string; slug: string };
  vendor: {
    id: string;
    storeName: string;
    logo?: { url: string } | null;
  };
  reviews?: Review[];
  _count?: { reviews: number };
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  price: string;
  stock: number;
  createdAt: string;
  isActive: boolean;
  images: { id: string; url: string }[];
  category: { id: string; name: string; slug: string };
  vendor: { id: string; storeName: string };
}

export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
  stock?: number;
  categoryId: string;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  categoryId?: string;
}

export interface ProductFilters {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  vendorId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "price_asc" | "price_desc" | "newest" | "popular";
}

import type { Review } from "./review.types";
