import api from "./axios";
import type { ApiResponse } from "../types/shared.types";
import type {
  MultipleUploadInput,
  SingleUploadInput,
  UploadedImage,
} from "../types/upload.types";

export const uploadApi = {
  single: (data: SingleUploadInput) =>
    api.post<ApiResponse<UploadedImage>>("/upload/single", data),

  multiple: (data: MultipleUploadInput) =>
    api.post<ApiResponse<UploadedImage[]>>("/upload/multiple", data),

  delete: (id: string) => api.delete<ApiResponse<null>>(`/upload/${id}`),
};
