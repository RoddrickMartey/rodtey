export interface InitializePaymentInput {
  orderId: string;
  callbackUrl: string;
}

export interface PaymentInitResponse {
  authorizationUrl: string;
  reference: string;
}

export interface Payout {
  id: string;
  amount: string;
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: string;
  order: { id: string; total: string; createdAt: string };
}
