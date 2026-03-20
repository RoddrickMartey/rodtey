import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRightIcon, FunnelIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { orderApi } from "@/api";
import type { Order, OrderStatus, UpdateableOrderStatus } from "@/types";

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
      className: "bg-gray-50 text-gray-500 border-gray-200",
    },
  };

const nextStatusOptions: Partial<Record<OrderStatus, UpdateableOrderStatus[]>> =
  {
    CONFIRMED: ["SHIPPED"],
    SHIPPED: ["DELIVERED"],
  };

export default function VendorOrdersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [updateDialog, setUpdateDialog] = useState<{
    order: Order;
    status: UpdateableOrderStatus;
  } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["orders", "vendor", page, statusFilter],
    queryFn: () =>
      orderApi.getVendorOrders({
        page,
        limit: 10,
        status: statusFilter === "all" ? undefined : statusFilter,
      }),
  });

  const orders = data?.data.data ?? [];
  const pagination = data?.data.pagination;

  const { mutate: updateStatus, isPending: isUpdating } = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: UpdateableOrderStatus;
    }) => orderApi.updateStatus(id, { status }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orders", "vendor"] });
      setUpdateDialog(null);
    },
  });

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {pagination?.total ?? 0} total orders
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-4 h-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All orders</SelectItem>
              <SelectItem value="CONFIRMED">Confirmed</SelectItem>
              <SelectItem value="SHIPPED">Shipped</SelectItem>
              <SelectItem value="DELIVERED">Delivered</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ─── Table ──────────────────────────────────── */}
      <div className="border border-border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 bg-muted animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            No orders found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Order
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Customer
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Items
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Date
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Status
                  </th>
                  <th className="text-right text-xs text-muted-foreground font-medium py-3 px-4">
                    Total
                  </th>
                  <th className="text-right text-xs text-muted-foreground font-medium py-3 px-4">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const config = statusConfig[order.status];
                  const nextOptions = nextStatusOptions[order.status] ?? [];

                  return (
                    <tr
                      key={order.id}
                      className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <Link
                          to={`/orders/${order.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          #{order.id.slice(0, 8).toUpperCase()}
                        </Link>
                      </td>

                      <td className="py-3 px-4 text-muted-foreground">
                        {order.buyer?.name ?? "—"}
                      </td>

                      <td className="py-3 px-4 text-muted-foreground">
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "item" : "items"}
                      </td>

                      <td className="py-3 px-4 text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("en-GH", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>

                      <td className="py-3 px-4">
                        <Badge
                          variant="outline"
                          className={`text-xs ${config.className}`}
                        >
                          {config.label}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 text-right font-semibold">
                        GHS {Number(order.total).toFixed(2)}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          {nextOptions.length > 0 && (
                            <Select
                              onValueChange={(status) =>
                                setUpdateDialog({
                                  order,
                                  status: status as UpdateableOrderStatus,
                                })
                              }
                            >
                              <SelectTrigger className="h-7 text-xs w-28">
                                <SelectValue placeholder="Update" />
                              </SelectTrigger>
                              <SelectContent>
                                {nextOptions.map((s) => (
                                  <SelectItem key={s} value={s}>
                                    Mark {statusConfig[s].label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          <Link to={`/orders/${order.id}`}>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-7 h-7"
                            >
                              <ArrowRightIcon className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── Pagination ─────────────────────────────── */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.hasPrevPage}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {pagination.pages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={!pagination.hasNextPage}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* ─── Update status confirmation dialog ──────── */}
      <Dialog
        open={!!updateDialog}
        onOpenChange={(o) => !o && setUpdateDialog(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Mark order as {updateDialog?.status.toLowerCase()}?
            </DialogTitle>
            <DialogDescription>
              Order #{updateDialog?.order.id.slice(0, 8).toUpperCase()} will be
              updated to{" "}
              <strong>
                {updateDialog?.status &&
                  statusConfig[updateDialog.status].label}
              </strong>
              . This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpdateDialog(null)}>
              Cancel
            </Button>
            <Button
              disabled={isUpdating}
              onClick={() => {
                if (updateDialog) {
                  updateStatus({
                    id: updateDialog.order.id,
                    status: updateDialog.status,
                  });
                }
              }}
            >
              {isUpdating ? "Updating..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
