import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  StorefrontIcon,
  PackageIcon,
  CurrencyDollarIcon,
  ShoppingCartIcon,
  PlusIcon,
  ArrowRightIcon,
  WarningCircleIcon,
  ClockIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StatCard from "@/components/vendor/StatCard";
import RecentOrders from "@/components/vendor/RecentOrders";
import { vendorApi, orderApi, productApi, paymentApi } from "@/api";

export default function VendorDashboardPage() {
  const { data: vendorData } = useQuery({
    queryKey: ["vendor", "me"],
    queryFn: () => vendorApi.getMe(),
  });

  const { data: ordersData } = useQuery({
    queryKey: ["orders", "vendor", 1],
    queryFn: () => orderApi.getVendorOrders({ page: 1, limit: 5 }),
  });

  const { data: productsData } = useQuery({
    queryKey: ["products", "me", 1],
    queryFn: () => productApi.getMe({ page: 1, limit: 1 }),
  });

  const { data: payoutsData } = useQuery({
    queryKey: ["payouts", "me"],
    queryFn: () => paymentApi.getMyPayouts({ limit: 100 }),
  });

  const vendor = vendorData?.data.data;
  const orders = ordersData?.data.data ?? [];
  const totalOrders = ordersData?.data.pagination?.total ?? 0;
  const totalProducts = productsData?.data.pagination?.total ?? 0;
  const payouts = payoutsData?.data.data ?? [];

  const totalRevenue = payouts
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pendingRevenue = payouts
    .filter((p) => p.status === "PENDING" || p.status === "PROCESSING")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const pendingOrders = orders.filter((o) => o.status === "PENDING").length;

  if (!vendor) {
    return (
      <div className="p-8 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-24 bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Welcome back, {vendor.storeName}
          </p>
        </div>
        <Link to="/vendor/products">
          <Button size="sm" className="gap-2">
            <PlusIcon className="w-4 h-4" weight="bold" />
            Add product
          </Button>
        </Link>
      </div>

      {/* ─── Store status banner ─────────────────────── */}
      {vendor.status === "PENDING" && (
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200">
          <ClockIcon
            className="w-5 h-5 text-amber-600 shrink-0 mt-0.5"
            weight="fill"
          />
          <div>
            <p className="text-sm font-semibold text-amber-700">
              Store pending approval
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              Your store is under review. You can set up products but they won't
              be visible until approved.
            </p>
          </div>
        </div>
      )}

      {vendor.status === "SUSPENDED" && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200">
          <WarningCircleIcon
            className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
            weight="fill"
          />
          <div>
            <p className="text-sm font-semibold text-red-700">
              Store suspended
            </p>
            <p className="text-xs text-red-600 mt-0.5">
              Your store has been suspended. Please contact support.
            </p>
          </div>
        </div>
      )}

      {/* ─── Stats ──────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border">
        <StatCard
          title="Total revenue"
          value={`GHS ${totalRevenue.toFixed(2)}`}
          sub="Completed payouts"
          icon={CurrencyDollarIcon}
        />
        <StatCard
          title="Pending revenue"
          value={`GHS ${pendingRevenue.toFixed(2)}`}
          sub="Awaiting payout"
          icon={CurrencyDollarIcon}
        />
        <StatCard
          title="Total orders"
          value={totalOrders}
          sub={`${pendingOrders} pending`}
          icon={ShoppingCartIcon}
        />
        <StatCard
          title="Products"
          value={totalProducts}
          sub={`In your store`}
          icon={PackageIcon}
        />
      </div>

      {/* ─── Quick actions ───────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "My products", to: "/vendor/products", icon: PackageIcon },
          { label: "Orders", to: "/vendor/orders", icon: ShoppingCartIcon },
          { label: "Payouts", to: "/vendor/payouts", icon: CurrencyDollarIcon },
          {
            label: "Store settings",
            to: "/vendor/settings",
            icon: StorefrontIcon,
          },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.to} to={action.to}>
              <div className="border border-border bg-card p-4 hover:bg-muted/50 transition-colors cursor-pointer">
                <Icon className="w-5 h-5 text-primary mb-2" weight="duotone" />
                <p className="text-sm font-medium">{action.label}</p>
                <ArrowRightIcon className="w-3 h-3 text-muted-foreground mt-1" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* ─── Store info card ─────────────────────────── */}
      <div className="border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Your store</h2>
          <Link to="/vendor/settings">
            <Button variant="ghost" size="sm" className="text-xs gap-1">
              Edit <ArrowRightIcon className="w-3 h-3" />
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {vendor.logo ? (
            <img
              src={vendor.logo.url}
              alt={vendor.storeName}
              className="w-14 h-14 object-cover border border-border"
            />
          ) : (
            <div className="w-14 h-14 bg-primary/10 flex items-center justify-center border border-border">
              <StorefrontIcon
                className="w-7 h-7 text-primary"
                weight="duotone"
              />
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <p className="font-semibold">{vendor.storeName}</p>
              <Badge
                variant="outline"
                className={`text-xs ${
                  vendor.status === "APPROVED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : vendor.status === "PENDING"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-red-50 text-red-700 border-red-200"
                }`}
              >
                {vendor.status}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
              {vendor.description ?? "No description yet"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {vendor._count?.products ?? 0} products
            </p>
          </div>
        </div>
      </div>

      {/* ─── Recent orders ──────────────────────────── */}
      <div className="border border-border bg-card">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold">Recent orders</h2>
          {totalOrders > 0 && (
            <Badge variant="secondary" className="text-xs">
              {totalOrders} total
            </Badge>
          )}
        </div>
        <div className="px-6 py-4">
          <RecentOrders orders={orders} />
        </div>
      </div>
    </div>
  );
}
