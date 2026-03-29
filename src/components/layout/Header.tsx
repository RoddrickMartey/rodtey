import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingBagIcon,
  ShoppingCartIcon,
  BellIcon,
  ChatCircleIcon,
  StorefrontIcon,
  PackageIcon,
  ReceiptIcon,
  UserIcon,
  SignOutIcon,
  GearIcon,
  PlusIcon,
  ShoppingCartSimpleIcon,
  CheckCircleIcon,
  StarIcon,
  CurrencyDollarIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthStore, useCartStore, useUIStore } from "@/store";
import { authApi } from "@/api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

// ─── Notification type config ────────────────────────────
const notifConfig = {
  order: {
    icon: ShoppingCartSimpleIcon,
    color: "text-blue-600",
    bg: "bg-blue-50",
    link: "/orders",
  },
  payment: {
    icon: CurrencyDollarIcon,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    link: "/orders",
  },
  review: {
    icon: StarIcon,
    color: "text-amber-600",
    bg: "bg-amber-50",
    link: "/vendor/products",
  },
  vendor: {
    icon: CheckCircleIcon,
    color: "text-primary",
    bg: "bg-primary/10",
    link: "/vendor/dashboard",
  },
  message: {
    icon: ChatCircleIcon,
    color: "text-purple-600",
    bg: "bg-purple-50",
    link: "/messages",
  },
};

export default function Header() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, clearUser } = useAuthStore();
  const { itemCount } = useCartStore();
  const {
    unreadMessages,
    unreadNotificationCount,
    notifications,
    markNotificationRead,
    clearNotifications,
  } = useUIStore();

  const cartCount = itemCount();
  const notifCount = unreadNotificationCount();

  const { mutate: logout } = useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      clearUser();
      queryClient.clear();
      navigate("/");
    },
  });

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* ─── Logo ───────────────────────────────── */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <ShoppingBagIcon
                className="w-4 h-4 text-primary-foreground"
                weight="fill"
              />
            </div>
            <span className="text-xl font-bold tracking-tight">Rodtey</span>
          </Link>

          {/* ─── Nav ────────────────────────────────── */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              to="/products"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Products
            </Link>
            <Link
              to="/categories"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Categories
            </Link>
            <Link
              to="/vendors"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Vendors
            </Link>
          </nav>

          {/* ─── Right side ─────────────────────────── */}
          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <>
                {/* Cart */}
                <Link to="/cart">
                  <Button variant="ghost" size="icon" className="relative">
                    <ShoppingCartIcon className="w-5 h-5" weight="regular" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium">
                        {cartCount > 9 ? "9+" : cartCount}
                      </span>
                    )}
                  </Button>
                </Link>

                {/* Messages */}
                <Link to="/messages">
                  <Button variant="ghost" size="icon" className="relative">
                    <ChatCircleIcon className="w-5 h-5" weight="regular" />
                    {unreadMessages > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium">
                        {unreadMessages > 9 ? "9+" : unreadMessages}
                      </span>
                    )}
                  </Button>
                </Link>

                {/* ─── Notifications ───────────────────── */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <BellIcon className="w-5 h-5" weight="regular" />
                      {notifCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium">
                          {notifCount > 9 ? "9+" : notifCount}
                        </span>
                      )}
                    </Button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-80 p-0">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">
                          Notifications
                        </span>
                        {notifCount > 0 && (
                          <Badge
                            variant="secondary"
                            className="text-xs h-5 px-1.5"
                          >
                            {notifCount} new
                          </Badge>
                        )}
                      </div>
                      {notifications.length > 0 && (
                        <button
                          className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearNotifications();
                          }}
                        >
                          <XIcon className="w-3 h-3" />
                          Clear all
                        </button>
                      )}
                    </div>

                    {/* List */}
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                        <BellIcon
                          className="w-8 h-8 text-muted-foreground/30 mb-2"
                          weight="duotone"
                        />
                        <p className="text-sm text-muted-foreground">
                          No notifications yet
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          You'll see order updates and alerts here
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-80 overflow-y-auto">
                        {notifications.slice(0, 10).map((n, i) => {
                          const config = notifConfig[n.type];
                          const Icon = config.icon;
                          return (
                            <div key={n.id}>
                              <DropdownMenuItem
                                className={cn(
                                  "flex items-start gap-3 px-4 py-3 cursor-pointer",
                                  !n.read && "bg-primary/5",
                                )}
                                onClick={() => {
                                  markNotificationRead(n.id);
                                  navigate(config.link);
                                }}
                              >
                                {/* Icon */}
                                <div
                                  className={cn(
                                    "w-8 h-8 flex items-center justify-center shrink-0 mt-0.5",
                                    config.bg,
                                  )}
                                >
                                  <Icon
                                    className={cn("w-4 h-4", config.color)}
                                    weight="duotone"
                                  />
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                  <p
                                    className={cn(
                                      "text-xs leading-relaxed",
                                      !n.read && "font-medium",
                                    )}
                                  >
                                    {n.message}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {formatDistanceToNow(
                                      new Date(n.createdAt),
                                      { addSuffix: true },
                                    )}
                                  </p>
                                </div>

                                {/* Unread dot */}
                                {!n.read && (
                                  <span className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1.5" />
                                )}
                              </DropdownMenuItem>
                              {i < notifications.slice(0, 10).length - 1 && (
                                <Separator />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Avatar dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-full"
                    >
                      <Avatar className="w-8 h-8">
                        <AvatarImage
                          src={user.avatar ?? undefined}
                          alt={user.name}
                        />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="flex flex-col gap-0.5">
                      <span className="font-semibold">{user.name}</span>
                      <span className="text-xs text-muted-foreground font-normal">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />

                    <DropdownMenuItem asChild>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <UserIcon className="w-4 h-4" />
                        My profile
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link
                        to="/orders"
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <PackageIcon className="w-4 h-4" />
                        My orders
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild>
                      <Link
                        to="/cart"
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <ShoppingCartIcon className="w-4 h-4" />
                        Cart
                        {cartCount > 0 && (
                          <Badge
                            variant="secondary"
                            className="ml-auto text-xs"
                          >
                            {cartCount}
                          </Badge>
                        )}
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    {user.role === "VENDOR" || user.role === "ADMIN" ? (
                      <>
                        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                          Vendor
                        </DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link
                            to="/vendor/dashboard"
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <StorefrontIcon className="w-4 h-4" />
                            Dashboard
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            to="/vendor/orders"
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <ReceiptIcon className="w-4 h-4" />
                            Vendor orders
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    ) : (
                      <>
                        <DropdownMenuItem asChild>
                          <Link
                            to="/vendor/create"
                            className="flex items-center gap-2 cursor-pointer text-primary"
                          >
                            <PlusIcon className="w-4 h-4" />
                            Start selling
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}

                    <DropdownMenuItem asChild>
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <GearIcon className="w-4 h-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
                      onClick={() => logout()}
                    >
                      <SignOutIcon className="w-4 h-4" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link to="/cart">
                  <Button variant="ghost" size="icon" className="relative">
                    <ShoppingCartIcon className="w-5 h-5" weight="regular" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium">
                        {cartCount > 9 ? "9+" : cartCount}
                      </span>
                    )}
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
