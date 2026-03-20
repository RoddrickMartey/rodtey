import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  PackageIcon,
  MapPinIcon,
  XCircleIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import OrderTimeline from "@/components/orders/OrderTimeline";
import { orderApi, paymentApi } from "@/api";
import { useAuthStore } from "@/store";
import type { ShippingAddress } from "@/types";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => orderApi.getById(id!),
    enabled: !!id,
  });

  const { mutate: cancelOrder, isPending: isCancelling } = useMutation({
    mutationFn: () => orderApi.cancel(id!),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["order", id] });
      void queryClient.invalidateQueries({ queryKey: ["orders", "me"] });
    },
  });

  const { mutate: initializePayment, isPending: isInitializingPayment } =
    useMutation({
      mutationFn: () =>
        paymentApi.initialize({
          orderId: id!,
          callbackUrl: `${window.location.origin}/payment/confirm`,
        }),
      onSuccess: (res) => {
        window.location.href = res.data.data.authorizationUrl;
      },
    });

  const order = data?.data.data;
  const shipping = order?.shippingAddress as ShippingAddress | undefined;

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
        <div className="h-8 bg-muted rounded animate-pulse w-48" />
        <div className="h-64 bg-muted rounded-xl animate-pulse" />
        <div className="h-48 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <PackageIcon
          className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4"
          weight="duotone"
        />
        <h2 className="text-xl font-semibold">Order not found</h2>
        <Link to="/orders" className="mt-4 inline-block">
          <Button variant="outline" className="gap-2">
            <ArrowLeftIcon className="w-4 h-4" />
            Back to orders
          </Button>
        </Link>
      </div>
    );
  }

  const isBuyer = order.buyer?.id === user?.id;
  const canCancel = isBuyer && order.status === "PENDING";
  const canPay =
    isBuyer && order.status === "PENDING" && !order.paymentReference;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ─── Back + header ───────────────────────────── */}
      <Link
        to="/orders"
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to orders
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleDateString("en-GH", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>

        <div className="flex gap-2">
          {canPay && (
            <Button
              size="sm"
              onClick={() => initializePayment()}
              disabled={isInitializingPayment}
            >
              {isInitializingPayment ? "Redirecting..." : "Pay now"}
            </Button>
          )}

          {canCancel && (
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/5"
                >
                  <XCircleIcon className="w-4 h-4" />
                  Cancel
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Cancel this order?</DialogTitle>
                  <DialogDescription>
                    This will cancel your order and restore stock. This action
                    cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline">Keep order</Button>
                  <Button
                    variant="destructive"
                    disabled={isCancelling}
                    onClick={() => cancelOrder()}
                  >
                    {isCancelling ? "Cancelling..." : "Cancel order"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* ─── Timeline ────────────────────────────── */}
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="font-semibold mb-6">Order status</h2>
          <OrderTimeline
            status={order.status}
            createdAt={order.createdAt}
            updatedAt={order.updatedAt}
          />
        </div>

        {/* ─── Shipping address ────────────────────── */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <MapPinIcon className="w-4 h-4 text-primary" weight="duotone" />
            <h2 className="font-semibold">Shipping address</h2>
          </div>
          {shipping && (
            <div className="text-sm text-muted-foreground space-y-1">
              <p className="text-foreground font-medium">{shipping.fullName}</p>
              <p>{shipping.phone}</p>
              <p>{shipping.address}</p>
              <p>
                {shipping.city}, {shipping.country}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ─── Order items ─────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-6 mt-6">
        <h2 className="font-semibold mb-4">Items ({order.items.length})</h2>

        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden shrink-0">
                {item.product.images[0] ? (
                  <img
                    src={item.product.images[0].url}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PackageIcon
                      className="w-6 h-6 text-muted-foreground/30"
                      weight="duotone"
                    />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link
                  to={`/products/${item.product.slug}`}
                  className="text-sm font-medium hover:text-primary transition-colors line-clamp-1"
                >
                  {item.product.name}
                </Link>
                {item.product.vendor && (
                  <p className="text-xs text-muted-foreground">
                    {item.product.vendor.storeName}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Qty: {item.quantity}
                </p>
              </div>

              <p className="text-sm font-bold shrink-0">
                GHS {(Number(item.price) * item.quantity).toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <Separator className="my-4" />

        <div className="flex items-center justify-between font-semibold">
          <span>Total</span>
          <span className="text-primary text-lg">
            GHS {Number(order.total).toFixed(2)}
          </span>
        </div>
      </div>

      {/* ─── Payment warning if unpaid ───────────────── */}
      {canPay && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 mt-6">
          <WarningCircleIcon
            className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
            weight="fill"
          />
          <div>
            <p className="text-sm font-semibold text-amber-700">
              Payment required
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              This order is awaiting payment. Click "Pay now" to complete your
              purchase.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
