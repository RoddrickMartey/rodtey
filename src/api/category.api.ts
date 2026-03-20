import api from "./axios";
import type { ApiResponse } from "../types/shared.types";
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../types/category.types";

export const categoryApi = {
  getAll: () => api.get<ApiResponse<Category[]>>("/categories"),

  getBySlug: (slug: string) =>
    api.get<ApiResponse<Category>>(`/categories/${slug}`),

  create: (data: CreateCategoryInput) =>
    api.post<ApiResponse<Category>>("/categories", data),

  update: (id: string, data: UpdateCategoryInput) =>
    api.patch<ApiResponse<Category>>(`/categories/${id}`, data),

  delete: (id: string) => api.delete<ApiResponse<null>>(`/categories/${id}`),
};
