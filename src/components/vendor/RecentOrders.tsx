import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Order, OrderStatus } from "@/types";

interface RecentOrdersProps {
  orders: Order[];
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

export default function RecentOrders({ orders }: RecentOrdersProps) {
  if (orders.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-muted-foreground">
        No orders yet
      </div>
    );
  }

  return (
    <div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Order
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Customer
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Date
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Status
            </th>
            <th className="text-right text-xs text-muted-foreground font-medium py-3">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const config = statusConfig[order.status];
            return (
              <tr
                key={order.id}
                className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
              >
                <td className="py-3 pr-4">
                  <Link
                    to={`/orders/${order.id}`}
                    className="font-medium text-primary hover:underline"
                  >
                    #{order.id.slice(0, 8).toUpperCase()}
                  </Link>
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {order.buyer?.name ?? "—"}
                </td>
                <td className="py-3 pr-4 text-muted-foreground">
                  {new Date(order.createdAt).toLocaleDateString("en-GH", {
                    month: "short",
                    day: "numeric",
                  })}
                </td>
                <td className="py-3 pr-4">
                  <Badge
                    variant="outline"
                    className={`text-xs ${config.className}`}
                  >
                    {config.label}
                  </Badge>
                </td>
                <td className="py-3 text-right font-semibold">
                  GHS {Number(order.total).toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div className="pt-4 flex justify-end">
        <Link to="/vendor/orders">
          <Button variant="ghost" size="sm" className="gap-2 text-xs">
            View all orders
            <ArrowRightIcon className="w-3 h-3" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
