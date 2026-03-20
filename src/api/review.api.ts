import api from "./axios";
import type { ApiResponse, PaginatedResponse } from "../types/shared.types";
import type {
  CreateReviewInput,
  Review,
  UpdateReviewInput,
} from "../types/review.types";

export const reviewApi = {
  getByProduct: (
    productId: string,
    params?: { page?: number; limit?: number },
  ) =>
    api.get<PaginatedResponse<Review> & { meta: { averageRating: number } }>(
      `/reviews/product/${productId}`,
      { params },
    ),

  getMyReviews: (params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Review>>("/reviews/me", { params }),

  create: (data: CreateReviewInput) =>
    api.post<ApiResponse<Review>>("/reviews", data),

  update: (id: string, data: UpdateReviewInput) =>
    api.patch<ApiResponse<Review>>(`/reviews/${id}`, data),

  delete: (id: string) => api.delete<ApiResponse<null>>(`/reviews/${id}`),
};
