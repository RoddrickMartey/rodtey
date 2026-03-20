export interface User {
  id: string;
  name: string;
  email: string;
  role: "USER" | "VENDOR" | "ADMIN";
  avatar?: string | null;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: "USER" | "VENDOR";
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data: User;
}
