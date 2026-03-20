import api from "./axios";
import type { ApiResponse, PaginatedResponse } from "../types/shared.types";
import type {
  CreateProductInput,
  Product,
  ProductFilters,
  ProductListItem,
  UpdateProductInput,
} from "../types/product.types";

export const productApi = {
  getAll: (params?: ProductFilters) =>
    api.get<PaginatedResponse<ProductListItem>>("/products", { params }),

  getMe: (params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<ProductListItem>>("/products/me", { params }),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Product>>(`/products/${slug}`),

  create: (data: CreateProductInput) =>
    api.post<ApiResponse<Product>>("/products", data),

  update: (id: string, data: UpdateProductInput) =>
    api.patch<ApiResponse<Product>>(`/products/${id}`, data),

  toggle: (id: string) =>
    api.patch<ApiResponse<{ id: string; isActive: boolean }>>(
      `/products/${id}/toggle`,
    ),

  delete: (id: string) => api.delete<ApiResponse<null>>(`/products/${id}`),
};
