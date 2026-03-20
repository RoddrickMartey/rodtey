import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CurrencyDollarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowCounterClockwiseIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { paymentApi } from "@/api";
import type { Payout } from "@/types";

type PayoutStatus = Payout["status"];

const statusConfig: Record<
  PayoutStatus,
  { label: string; className: string; icon: React.ElementType }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    icon: ClockIcon,
  },
  PROCESSING: {
    label: "Processing",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    icon: ArrowCounterClockwiseIcon,
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: CheckCircleIcon,
  },
  FAILED: {
    label: "Failed",
    className: "bg-red-50 text-red-700 border-red-200",
    icon: XCircleIcon,
  },
};

export default function VendorPayoutsPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["payouts", "me", page],
    queryFn: () => paymentApi.getMyPayouts({ page, limit: 10 }),
  });

  const payouts = data?.data.data ?? [];
  const pagination = data?.data.pagination;

  // summary stats
  const totalCompleted = payouts
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const totalPending = payouts
    .filter((p) => p.status === "PENDING" || p.status === "PROCESSING")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* ─── Header ─────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payouts</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your earnings from completed orders
        </p>
      </div>

      {/* ─── Summary cards ──────────────────────────── */}
      <div className="grid grid-cols-2 gap-px bg-border">
        <div className="bg-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Total received
              </p>
              <p className="text-2xl font-bold mt-1">
                GHS {totalCompleted.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Completed payouts
              </p>
            </div>
            <div className="w-10 h-10 bg-emerald-50 flex items-center justify-center">
              <CheckCircleIcon
                className="w-5 h-5 text-emerald-600"
                weight="duotone"
              />
            </div>
          </div>
        </div>

        <div className="bg-card p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                Pending
              </p>
              <p className="text-2xl font-bold mt-1">
                GHS {totalPending.toFixed(2)}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Awaiting processing
              </p>
            </div>
            <div className="w-10 h-10 bg-amber-50 flex items-center justify-center">
              <ClockIcon className="w-5 h-5 text-amber-600" weight="duotone" />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Note ───────────────────────────────────── */}
      <div className="flex items-start gap-3 p-4 bg-muted/50 border border-border">
        <CurrencyDollarIcon
          className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5"
          weight="duotone"
        />
        <p className="text-xs text-muted-foreground">
          Payouts are processed by the Rodtey team after order delivery is
          confirmed. A 10% platform fee is deducted from each payout.
        </p>
      </div>

      {/* ─── Table ──────────────────────────────────── */}
      <div className="border border-border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 bg-muted animate-pulse" />
            ))}
          </div>
        ) : payouts.length === 0 ? (
          <div className="py-16 text-center">
            <CurrencyDollarIcon
              className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3"
              weight="duotone"
            />
            <p className="text-sm text-muted-foreground">No payouts yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Payouts appear here after orders are delivered
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Payout ID
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Order
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Order total
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Date
                  </th>
                  <th className="text-left text-xs text-muted-foreground font-medium py-3 px-4">
                    Status
                  </th>
                  <th className="text-right text-xs text-muted-foreground font-medium py-3 px-4">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {payouts.map((payout) => {
                  const config = statusConfig[payout.status];
                  const Icon = config.icon;
                  return (
                    <tr
                      key={payout.id}
                      className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-muted-foreground">
                        #{payout.id.slice(0, 8).toUpperCase()}
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-medium text-xs">
                          #{payout.order.id.slice(0, 8).toUpperCase()}
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          GHS {Number(payout.order.total).toFixed(2)} order
                        </p>
                      </td>

                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        GHS {Number(payout.order.total).toFixed(2)}
                      </td>

                      <td className="py-3 px-4 text-muted-foreground text-xs">
                        {new Date(payout.createdAt).toLocaleDateString(
                          "en-GH",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <Badge
                          variant="outline"
                          className={`text-xs inline-flex items-center gap-1 ${config.className}`}
                        >
                          <Icon className="w-3 h-3" weight="fill" />
                          {config.label}
                        </Badge>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <span
                          className={`font-bold ${
                            payout.status === "COMPLETED"
                              ? "text-emerald-600"
                              : "text-foreground"
                          }`}
                        >
                          GHS {Number(payout.amount).toFixed(2)}
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          after 10% fee
                        </p>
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
    </div>
  );
}
