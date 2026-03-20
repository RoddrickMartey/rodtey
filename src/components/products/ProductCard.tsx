import { Link } from "react-router-dom";
import { ShoppingCartIcon, ShoppingBagIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store";
import type { ProductListItem } from "@/types";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: ProductListItem;
  className?: string;
}

export default function ProductCard({ product, className }: ProductCardProps) {
  const { addItem, items } = useCartStore();
  const inCart = items.some((i) => i.product.id === product.id);
  const outOfStock = product.stock === 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!outOfStock) addItem(product);
  };

  return (
    <Link
      to={`/products/${product.slug}`}
      className={cn(
        "group border border-border bg-card overflow-hidden",
        "hover:border-primary hover:shadow-md transition-all duration-200",
        "flex flex-col",
        className,
      )}
    >
      {/* Image */}
      <div className="relative aspect-square bg-muted overflow-hidden">
        {product.images[0] ? (
          <img
            src={product.images[0].url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-primary/5">
            <ShoppingBagIcon
              className="w-10 h-10 text-primary/30"
              weight="duotone"
            />
          </div>
        )}

        {/* Out of stock overlay */}
        {outOfStock && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <Badge variant="secondary">Out of stock</Badge>
          </div>
        )}

        {/* Quick add to cart */}
        {!outOfStock && (
          <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <Button
              size="icon"
              className="w-8 h-8 rounded-full shadow-md"
              onClick={handleAddToCart}
            >
              <ShoppingCartIcon
                className="w-4 h-4"
                weight={inCart ? "fill" : "regular"}
              />
            </Button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <p className="text-xs text-muted-foreground truncate">
          {product.vendor.storeName}
        </p>
        <p className="text-sm font-medium leading-tight line-clamp-2 flex-1">
          {product.name}
        </p>
        <div className="flex items-center justify-between mt-1">
          <p className="text-base font-bold text-primary">
            GHS {Number(product.price).toFixed(2)}
          </p>
          {inCart && (
            <Badge variant="secondary" className="text-xs">
              In cart
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
