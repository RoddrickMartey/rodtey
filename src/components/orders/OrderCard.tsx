import { Link } from "react-router-dom";
import { PackageIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import type { Order, OrderStatus } from "@/types";

interface OrderCardProps {
  order: Order;
}

const statusConfig: Record<OrderStatus, { label: string; className: string }> =
  {
    PENDING: {
      label: "Pending",
      className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    CONFIRMED: {
      label: "Confirmed",
      className: "bg-blue-50 text-blue-700 border-blue-200",
    },
    SHIPPED: {
      label: "Shipped",
      className: "bg-purple-50 text-purple-700 border-purple-200",
    },
    DELIVERED: {
      label: "Delivered",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    CANCELLED: {
      label: "Cancelled",
      className: "bg-red-50 text-red-700 border-red-200",
    },
    REFUNDED: {
      label: "Refunded",
      className: "bg-gray-50 text-gray-700 border-gray-200",
    },
  };

export default function OrderCard({ order }: OrderCardProps) {
  const config = statusConfig[order.status];
  const firstImage = order.items[0]?.product.images[0]?.url;
  const extraCount = order.items.length - 1;

  return (
    <Link
      to={`/orders/${order.id}`}
      className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-primary hover:shadow-sm transition-all duration-200"
    >
      {/* Images stack */}
      <div className="relative w-14 h-14 shrink-0">
        {firstImage ? (
          <img
            src={firstImage}
            alt={order.items[0]?.product.name}
            className="w-14 h-14 rounded-lg object-cover border border-border"
          />
        ) : (
          <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center">
            <PackageIcon
              className="w-6 h-6 text-muted-foreground/40"
              weight="duotone"
            />
          </div>
        )}
        {extraCount > 0 && (
          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-muted border border-border text-xs flex items-center justify-center font-medium">
            +{extraCount}
          </span>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-sm font-medium truncate">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </p>
          <Badge
            variant="outline"
            className={`text-xs shrink-0 ${config.className}`}
          >
            {config.label}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {order.items.length} {order.items.length === 1 ? "item" : "items"} ·{" "}
          {new Date(order.createdAt).toLocaleDateString("en-GH", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
        <p className="text-sm font-bold text-primary mt-1">
          GHS {Number(order.total).toFixed(2)}
        </p>
      </div>

      <ArrowRightIcon className="w-4 h-4 text-muted-foreground shrink-0" />
    </Link>
  );
}
