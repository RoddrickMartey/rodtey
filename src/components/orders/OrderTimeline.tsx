import {
  ClockIcon,
  CheckCircleIcon,
  TruckIcon,
  PackageIcon,
  XCircleIcon,
  ArrowCounterClockwiseIcon,
} from "@phosphor-icons/react";
import type { OrderStatus } from "@/types";

interface OrderTimelineProps {
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

const steps: {
  status: OrderStatus;
  label: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    status: "PENDING",
    label: "Order placed",
    description: "Your order has been received",
    icon: ClockIcon,
  },
  {
    status: "CONFIRMED",
    label: "Confirmed",
    description: "Vendor confirmed your order",
    icon: CheckCircleIcon,
  },
  {
    status: "SHIPPED",
    label: "Shipped",
    description: "Your order is on its way",
    icon: TruckIcon,
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    description: "Order delivered successfully",
    icon: PackageIcon,
  },
];

const cancelledStep = {
  status: "CANCELLED" as OrderStatus,
  label: "Cancelled",
  description: "This order was cancelled",
  icon: XCircleIcon,
};

const refundedStep = {
  status: "REFUNDED" as OrderStatus,
  label: "Refunded",
  description: "Payment has been refunded",
  icon: ArrowCounterClockwiseIcon,
};

const statusOrder: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
];

export default function OrderTimeline({
  status,
  createdAt,
  updatedAt,
}: OrderTimelineProps) {
  const isCancelled = status === "CANCELLED";
  const isRefunded = status === "REFUNDED";
  const currentIndex = statusOrder.indexOf(status);

  if (isCancelled || isRefunded) {
    const step = isCancelled ? cancelledStep : refundedStep;
    const Icon = step.icon;

    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200">
        <Icon className="w-6 h-6 text-red-600 shrink-0" weight="fill" />
        <div>
          <p className="text-sm font-semibold text-red-700">{step.label}</p>
          <p className="text-xs text-red-600">{step.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {steps.map((step, index) => {
        const Icon = step.icon;
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        const isUpcoming = index > currentIndex;
        const isLast = index === steps.length - 1;

        return (
          <div key={step.status} className="flex gap-4">
            {/* Icon + line */}
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                  isDone
                    ? "bg-primary border-primary"
                    : isCurrent
                      ? "bg-primary/10 border-primary"
                      : "bg-muted border-border"
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isDone
                      ? "text-primary-foreground"
                      : isCurrent
                        ? "text-primary"
                        : "text-muted-foreground"
                  }`}
                  weight={isDone || isCurrent ? "fill" : "regular"}
                />
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 h-8 mt-1 ${
                    isDone ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </div>

            {/* Content */}
            <div className="pb-8 pt-1.5">
              <p
                className={`text-sm font-semibold ${
                  isUpcoming ? "text-muted-foreground" : "text-foreground"
                }`}
              >
                {step.label}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isCurrent
                  ? new Date(updatedAt).toLocaleDateString("en-GH", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : isDone
                    ? step.description
                    : step.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
