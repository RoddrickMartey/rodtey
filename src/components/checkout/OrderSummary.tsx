import { ShoppingBagIcon } from "@phosphor-icons/react";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/store";

export default function OrderSummary() {
  const { items, total } = useCartStore();
  const cartTotal = total();

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="font-semibold mb-4">Order summary</h2>

      {/* Items */}
      <div className="space-y-3 mb-4">
        {items.map((item) => (
          <div key={item.product.id} className="flex items-center gap-3">
            {/* Thumbnail */}
            <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden shrink-0">
              {item.product.images[0] ? (
                <img
                  src={item.product.images[0].url}
                  alt={item.product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBagIcon
                    className="w-5 h-5 text-primary/20"
                    weight="duotone"
                  />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {item.product.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {item.product.vendor.storeName} · qty {item.quantity}
              </p>
            </div>

            {/* Price */}
            <p className="text-sm font-semibold shrink-0">
              GHS {(Number(item.product.price) * item.quantity).toFixed(2)}
            </p>
          </div>
        ))}
      </div>

      <Separator className="my-4" />

      {/* Totals */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <span>GHS {cartTotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-muted-foreground">
          <span>Shipping</span>
          <span>Calculated by vendor</span>
        </div>
      </div>

      <Separator className="my-4" />

      <div className="flex justify-between font-semibold">
        <span>Total</span>
        <span className="text-primary text-lg">GHS {cartTotal.toFixed(2)}</span>
      </div>
    </div>
  );
}
