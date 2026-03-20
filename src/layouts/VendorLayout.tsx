import { Link, Outlet, useLocation } from "react-router-dom";
import {
  StorefrontIcon,
  PackageIcon,
  ShoppingCartIcon,
  CurrencyDollarIcon,
  GearIcon,
  HouseIcon,
  ShoppingBagIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store";

const navItems = [
  { label: "Dashboard", to: "/vendor/dashboard", icon: HouseIcon },
  { label: "Products", to: "/vendor/products", icon: PackageIcon },
  { label: "Orders", to: "/vendor/orders", icon: ShoppingCartIcon },
  { label: "Payouts", to: "/vendor/payouts", icon: CurrencyDollarIcon },
  { label: "Settings", to: "/vendor/settings", icon: GearIcon },
];

export default function VendorLayout() {
  const location = useLocation();
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-background flex">
      {/* ─── Sidebar ────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-56 border-r border-border bg-card shrink-0">
        {/* Logo */}
        <div className="px-5 py-4 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary flex items-center justify-center">
              <ShoppingBagIcon
                className="w-4 h-4 text-primary-foreground"
                weight="fill"
              />
            </div>
            <span className="font-bold text-sm tracking-tight">Rodtey</span>
            <span className="text-xs text-muted-foreground ml-auto">
              Vendor
            </span>
          </Link>
        </div>

        {/* Store info */}
        <div className="px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <StorefrontIcon className="w-4 h-4 text-primary" weight="duotone" />
            <p className="text-xs font-medium truncate text-muted-foreground">
              {user?.role === "VENDOR" ? "Your store" : "Admin"}
            </p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 px-5 py-2.5 text-sm transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary font-medium border-r-2 border-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                )}
              >
                <Icon
                  className="w-4 h-4 shrink-0"
                  weight={isActive ? "fill" : "regular"}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Back to store */}
        <div className="px-5 py-4 border-t border-border">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <ShoppingBagIcon className="w-3.5 h-3.5" />
            Back to store
          </Link>
        </div>
      </aside>

      {/* ─── Mobile top nav ──────────────────────────── */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center gap-4 overflow-x-auto">
        <Link to="/" className="shrink-0">
          <div className="w-7 h-7 bg-primary flex items-center justify-center">
            <ShoppingBagIcon
              className="w-4 h-4 text-primary-foreground"
              weight="fill"
            />
          </div>
        </Link>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-1.5 text-xs shrink-0 py-1 border-b-2 transition-colors",
                isActive
                  ? "text-primary border-primary font-medium"
                  : "text-muted-foreground border-transparent hover:text-foreground",
              )}
            >
              <Icon
                className="w-3.5 h-3.5"
                weight={isActive ? "fill" : "regular"}
              />
              {item.label}
            </Link>
          );
        })}
      </div>

      {/* ─── Main content ────────────────────────────── */}
      <main className="flex-1 min-w-0 lg:mt-0 mt-14">
        <Outlet />
      </main>
    </div>
  );
}
