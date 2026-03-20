import api from "./axios";
import type { ApiResponse } from "../types/shared.types";
import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  User,
} from "../types/auth.types";

export const authApi = {
  register: (data: RegisterInput) =>
    api.post<ApiResponse<null>>("/auth/register", data),

  login: (data: LoginInput) => api.post<AuthResponse>("/auth/login", data),

  logout: () => api.post<ApiResponse<null>>("/auth/logout"),

  refresh: () => api.post<ApiResponse<null>>("/auth/refresh"),

  getMe: () => api.get<ApiResponse<User>>("/auth/me"),
  getToken: () => api.get<ApiResponse<{ accessToken: string }>>("/auth/token"),
};
