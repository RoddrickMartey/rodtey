import { QueryClient } from "@tanstack/react-query";
import type { ApiError } from "@/types";
import axios from "axios";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if (axios.isAxiosError(error)) {
          const data = error.response?.data as ApiError;
          // don't retry on auth errors or not found
          if (error.response?.status === 401) return false;
          if (error.response?.status === 403) return false;
          if (error.response?.status === 404) return false;
          if (data?.validationError) return false;
        }
        return failureCount < 2;
      },
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});
