import { Link } from "react-router-dom";
import {
  MinusIcon,
  PlusIcon,
  TrashIcon,
  ShoppingBagIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store";

interface CartItemProps {
  productId: string;
  name: string;
  slug: string;
  price: string;
  stock: number;
  quantity: number;
  imageUrl?: string;
  vendorName: string;
}

export default function CartItem({
  productId,
  name,
  slug,
  price,
  stock,
  quantity,
  imageUrl,
  vendorName,
}: CartItemProps) {
  const { updateQuantity, removeItem } = useCartStore();

  const subtotal = Number(price) * quantity;

  return (
    <div className="flex gap-4 py-4 border-b border-border last:border-0">
      {/* Image */}
      <Link to={`/products/${slug}`} className="shrink-0">
        <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBagIcon
                className="w-8 h-8 text-primary/20"
                weight="duotone"
              />
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="flex flex-col gap-1 flex-1 min-w-0">
        <Link
          to={`/products/${slug}`}
          className="text-sm font-medium hover:text-primary transition-colors line-clamp-2 leading-tight"
        >
          {name}
        </Link>
        <p className="text-xs text-muted-foreground">{vendorName}</p>
        <p className="text-sm font-bold text-primary mt-auto">
          GHS {subtotal.toFixed(2)}
        </p>
      </div>

      {/* Quantity + remove */}
      <div className="flex flex-col items-end justify-between shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="w-7 h-7 text-muted-foreground hover:text-destructive"
          onClick={() => removeItem(productId)}
        >
          <TrashIcon className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-1 border border-border rounded-lg p-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7"
            onClick={() => updateQuantity(productId, quantity - 1)}
          >
            <MinusIcon className="w-3 h-3" />
          </Button>
          <span className="w-7 text-center text-sm font-semibold">
            {quantity}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="w-7 h-7"
            onClick={() => updateQuantity(productId, quantity + 1)}
            disabled={quantity >= stock}
          >
            <PlusIcon className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
