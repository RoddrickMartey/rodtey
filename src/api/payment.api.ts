import api from "./axios";
import type { ApiResponse, PaginatedResponse } from "../types/shared.types";
import type {
  InitializePaymentInput,
  PaymentInitResponse,
  Payout,
} from "../types/payment.types";

export const paymentApi = {
  initialize: (data: InitializePaymentInput) =>
    api.post<ApiResponse<PaymentInitResponse>>("/payments/initialize", data),

  verify: (reference: string) =>
    api.get<ApiResponse<null>>(`/payments/verify/${reference}`),

  getMyPayouts: (params?: { page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Payout>>("/payments/payouts", { params }),
};
