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
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

export default function Header() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, clearUser } = useAuthStore();
  const { itemCount } = useCartStore();
  const { unreadMessages, unreadNotificationCount, notifications } =
    useUIStore();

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

                {/* Notifications */}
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
                  <DropdownMenuContent align="end" className="w-80">
                    <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-sm text-muted-foreground">
                        No notifications yet
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <DropdownMenuItem
                          key={n.id}
                          className="relative flex flex-col items-start gap-1 py-3"
                        >
                          <span className="text-sm">{n.message}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                          {!n.read && (
                            <span className="w-2 h-2 bg-primary rounded-full absolute right-3 top-3" />
                          )}
                        </DropdownMenuItem>
                      ))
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

                    {/* Vendor section */}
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
                {/* Cart for guests */}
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
