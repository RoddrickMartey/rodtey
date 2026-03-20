import api from "./axios";
import type { ApiResponse } from "../types/shared.types";
import type {
  ChangePasswordInput,
  UpdateProfileInput,
  UserProfile,
} from "../types/user.types";

export const userApi = {
  getProfile: () => api.get<ApiResponse<UserProfile>>("/users/me"),

  updateProfile: (data: UpdateProfileInput) =>
    api.patch<ApiResponse<UserProfile>>("/users/me", data),

  changePassword: (data: ChangePasswordInput) =>
    api.patch<ApiResponse<null>>("/users/me/password", data),

  deleteAccount: (password: string) =>
    api.delete<ApiResponse<null>>("/users/me", { data: { password } }),
  getById: (id: string) =>
    api.get<
      ApiResponse<{ id: string; name: string; avatar: { url: string } | null }>
    >(`/users/${id}`),
};
