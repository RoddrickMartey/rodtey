import { useEffect, useState, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import {
  CheckCircleIcon,
  XCircleIcon,
  SpinnerIcon,
  ArrowRightIcon,
  ReceiptIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { paymentApi } from "@/api";
import axios from "axios";

export default function PaymentConfirmPage() {
  const [searchParams] = useSearchParams();
  const [isAlreadyConfirmed, setIsAlreadyConfirmed] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const orderId = searchParams.get("orderId");
  const reference = searchParams.get("reference");
  const hasFired = useRef(false);

  const mode: "initialize" | "verify" | "invalid" = reference
    ? "verify"
    : orderId
      ? "initialize"
      : "invalid";

  // ─── Initialize payment ──────────────────────────
  const {
    mutate: initializePayment,
    isPending: isInitializing,
    isError: initError,
  } = useMutation({
    mutationFn: () =>
      paymentApi.initialize({
        orderId: orderId!,
        callbackUrl: `${window.location.origin}/payment/confirm`,
      }),
    onSuccess: (res) => {
      window.location.href = res.data.data.authorizationUrl;
    },
  });

  // ─── Verify payment ──────────────────────────────
  const {
    mutate: verifyPayment,
    isPending: isVerifying,
    isError: verifyError,
    isSuccess: verifySuccess,
  } = useMutation({
    mutationFn: () => paymentApi.verify(reference!),
    onSuccess: () => {
      setIsVerified(true);
    },
    onError: (error) => {
      console.info("verify error:", error);
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        setIsAlreadyConfirmed(true);
      }
    },
  });

  useEffect(() => {
    if (hasFired.current) return;
    hasFired.current = true;
    if (mode === "initialize") initializePayment();
    if (mode === "verify") verifyPayment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Derived UI state ────────────
  const isSuccess = verifySuccess || isAlreadyConfirmed || isVerified;

  const isRealVerifyError =
    verifyError &&
    !(axios.isAxiosError(verifyError) && verifyError.response?.status === 409);
  const isFailed = mode === "invalid" || initError || isRealVerifyError;

  const isLoading = (isInitializing || isVerifying) && !isSuccess && !isFailed;

  const loadingMessage = isInitializing
    ? "Preparing your payment..."
    : "Verifying your payment...";

  const loadingSubtext = isInitializing
    ? "You will be redirected to Paystack shortly."
    : "Almost done, just confirming with Paystack.";

  const errorMessage =
    mode === "invalid"
      ? "Invalid payment session."
      : initError
        ? "Failed to initialize payment. Please try again."
        : "Payment could not be verified. Please contact support.";

  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col items-center gap-4">
          <SpinnerIcon className="w-12 h-12 text-primary animate-spin" />
          <h2 className="text-xl font-bold">{loadingMessage}</h2>
          <p className="text-muted-foreground text-sm">{loadingSubtext}</p>
        </div>
      )}

      {/* Success */}
      {isSuccess && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center">
            <CheckCircleIcon
              className="w-10 h-10 text-emerald-600"
              weight="fill"
            />
          </div>
          <h2 className="text-2xl font-bold">Payment successful!</h2>
          <p className="text-muted-foreground text-sm">
            Your order has been confirmed. You'll receive updates as your items
            are prepared and shipped.
          </p>
          <div className="flex flex-col gap-3 w-full mt-4">
            <Link to="/orders">
              <Button className="w-full gap-2">
                <ReceiptIcon className="w-4 h-4" weight="fill" />
                View my orders
              </Button>
            </Link>
            <Link to="/products">
              <Button variant="outline" className="w-full gap-2">
                Continue shopping
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Failed */}
      {isFailed && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <XCircleIcon className="w-10 h-10 text-destructive" weight="fill" />
          </div>
          <h2 className="text-2xl font-bold">Payment failed</h2>
          <p className="text-muted-foreground text-sm">{errorMessage}</p>
          <div className="flex flex-col gap-3 w-full mt-4">
            <Link to="/orders">
              <Button variant="outline" className="w-full gap-2">
                <ReceiptIcon className="w-4 h-4" />
                Check my orders
              </Button>
            </Link>
            <Link to="/cart">
              <Button variant="ghost" className="w-full">
                Back to cart
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
