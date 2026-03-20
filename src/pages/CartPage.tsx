import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCartIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  TrashIcon,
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
import CartItem from "@/components/cart/CartItem";
import { useCartStore } from "@/store";
import { useAuthStore } from "@/store";

export default function CartPage() {
  const navigate = useNavigate();
  const { items, clearCart, total, itemCount } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const cartTotal = total();
  const count = itemCount();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate("/login?redirect=/checkout");
      return;
    }
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
            <ShoppingCartIcon
              className="w-10 h-10 text-muted-foreground/40"
              weight="duotone"
            />
          </div>
          <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground text-sm mb-8">
            Looks like you haven't added anything yet. Browse our products and
            find something you love.
          </p>
          <Link to="/products">
            <Button className="gap-2">
              <ArrowLeftIcon className="w-4 h-4" />
              Browse products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your cart</h1>
          <p className="text-muted-foreground mt-1">
            {count} {count === 1 ? "item" : "items"}
          </p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-muted-foreground hover:text-destructive"
            >
              <TrashIcon className="w-4 h-4" />
              Clear cart
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Clear your cart?</DialogTitle>
              <DialogDescription>
                This will remove all {count} items from your cart. This action
                cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline">Cancel</Button>
              <Button variant="destructive" onClick={clearCart}>
                Clear cart
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ─── Cart items ──────────────────────────── */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-4">
            {items.map((item) => (
              <CartItem
                key={item.product.id}
                productId={item.product.id}
                name={item.product.name}
                slug={item.product.slug}
                price={item.product.price}
                stock={item.product.stock}
                quantity={item.quantity}
                imageUrl={item.product.images[0]?.url}
                vendorName={item.product.vendor.storeName}
              />
            ))}
          </div>

          <Link
            to="/products"
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mt-4"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Continue shopping
          </Link>
        </div>

        {/* ─── Order summary ───────────────────────── */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-border bg-card p-6 sticky top-24">
            <h2 className="font-semibold mb-4">Order summary</h2>

            <div className="space-y-3 text-sm">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between text-muted-foreground"
                >
                  <span className="truncate max-w-40">
                    {item.product.name}{" "}
                    <span className="text-xs">×{item.quantity}</span>
                  </span>
                  <span className="shrink-0 font-medium text-foreground">
                    GHS{" "}
                    {(Number(item.product.price) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="flex items-center justify-between font-semibold">
              <span>Total</span>
              <span className="text-primary text-lg">
                GHS {cartTotal.toFixed(2)}
              </span>
            </div>

            <p className="text-xs text-muted-foreground mt-2 mb-6">
              Shipping and taxes calculated at checkout
            </p>

            <Button size="lg" className="w-full gap-2" onClick={handleCheckout}>
              Proceed to checkout
              <ArrowRightIcon className="w-4 h-4" />
            </Button>

            {!isAuthenticated && (
              <p className="text-xs text-center text-muted-foreground mt-3">
                You'll be asked to sign in before checkout
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
