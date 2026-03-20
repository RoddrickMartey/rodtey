import axios, { type AxiosRequestConfig } from "axios";
import { useAuthStore } from "@/store";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1",
  withCredentials: true,
});

interface RetryConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let failedQueue: {
  resolve: () => void;
  reject: (error: unknown) => void;
}[] = [];

const processQueue = (error?: unknown) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve();
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config as RetryConfig;

    // ✅ handle network errors safely
    if (!error.response) {
      return Promise.reject(error);
    }

    const { status, data } = error.response;

    // ─── Refresh flow ─────────────────────────────
    if (status === 401 && data?.refresh && !original._retry) {
      // ❗ prevent infinite loop
      if (original.url?.includes("/auth/refresh")) {
        useAuthStore.getState().clearUser();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise<void>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => api(original))
          .catch((err) => Promise.reject(err));
      }

      original._retry = true;
      isRefreshing = true;

      try {
        await api.post("/auth/refresh");

        processQueue();
        return api(original);
      } catch (refreshError) {
        processQueue(refreshError);

        useAuthStore.getState().clearUser();

        // better than hard reload
        window.location.assign("/login");

        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // ─── Forced logout ────────────────────────────
    if (status === 401 && data?.logout) {
      useAuthStore.getState().clearUser();
      window.location.assign("/login");
    }

    return Promise.reject(error);
  },
);

export default api;
