import api from "./axios";
import type { ApiResponse, PaginatedResponse } from "../types/shared.types";
import type {
  CreateOrderInput,
  Order,
  UpdateOrderStatusInput,
} from "../types/order.types";

export const orderApi = {
  create: (data: CreateOrderInput) =>
    api.post<ApiResponse<Order>>("/orders", data),

  getMyOrders: (params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Order>>("/orders/me", { params }),

  getVendorOrders: (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) => api.get<PaginatedResponse<Order>>("/orders/vendor", { params }),

  getById: (id: string) => api.get<ApiResponse<Order>>(`/orders/${id}`),

  updateStatus: (id: string, data: UpdateOrderStatusInput) =>
    api.patch<ApiResponse<Order>>(`/orders/${id}/status`, data),

  cancel: (id: string) => api.patch<ApiResponse<null>>(`/orders/${id}/cancel`),
};
