import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCartIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store";
import { useAuthStore } from "@/store";
import type { ProductListItem } from "@/types";

interface AddToCartProps {
  product: ProductListItem;
}

export default function AddToCart({ product }: AddToCartProps) {
  const navigate = useNavigate();
  const { addItem, items, updateQuantity, removeItem } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [qty, setQty] = useState(1);

  const cartItem = items.find((i) => i.product.id === product.id);
  const inCart = !!cartItem;
  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    if (!isAuthenticated) {
      navigate("/login?redirect=/products/" + product.slug);
      return;
    }
    addItem(product, qty);
  };

  const handleIncrease = () => {
    if (cartItem) {
      updateQuantity(product.id, cartItem.quantity + 1);
    }
  };

  const handleDecrease = () => {
    if (cartItem) {
      if (cartItem.quantity === 1) {
        removeItem(product.id);
      } else {
        updateQuantity(product.id, cartItem.quantity - 1);
      }
    }
  };

  if (outOfStock) {
    return (
      <Button disabled className="w-full" size="lg">
        Out of stock
      </Button>
    );
  }

  if (inCart) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 border border-border p-1">
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={handleDecrease}
          >
            <MinusIcon className="w-4 h-4" />
          </Button>
          <span className="w-8 text-center text-sm font-semibold">
            {cartItem.quantity}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="w-8 h-8"
            onClick={handleIncrease}
            disabled={cartItem.quantity >= product.stock}
          >
            <PlusIcon className="w-4 h-4" />
          </Button>
        </div>
        <Button
          variant="outline"
          size="lg"
          className="flex-1"
          onClick={() => navigate("/cart")}
        >
          View cart
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {/* Quantity selector before adding */}
      <div className="flex items-center gap-2 border border-border p-1">
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1}
        >
          <MinusIcon className="w-4 h-4" />
        </Button>
        <span className="w-8 text-center text-sm font-semibold">{qty}</span>
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8"
          onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
          disabled={qty >= product.stock}
        >
          <PlusIcon className="w-4 h-4" />
        </Button>
      </div>

      <Button size="lg" className="flex-1 gap-2" onClick={handleAdd}>
        <ShoppingCartIcon className="w-5 h-5" weight="fill" />
        Add to cart
      </Button>
    </div>
  );
}
