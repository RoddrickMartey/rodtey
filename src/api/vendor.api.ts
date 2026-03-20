import api from "./axios";
import type { ApiResponse, PaginatedResponse } from "../types/shared.types";
import type {
  CreateVendorInput,
  UpdateVendorInput,
  Vendor,
  VendorListItem,
  VendorMe,
} from "../types/vendor.types";

export const vendorApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<PaginatedResponse<VendorListItem>>("/vendors", { params }),

  getMe: () => api.get<ApiResponse<VendorMe>>("/vendors/me"),
  getById: (id: string) => api.get<ApiResponse<Vendor>>(`/vendors/${id}`),

  create: (data: CreateVendorInput) =>
    api.post<ApiResponse<Vendor>>("/vendors", data),

  update: (data: UpdateVendorInput) =>
    api.patch<ApiResponse<Vendor>>("/vendors/me", data),
};
