import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRightIcon,
  ShoppingBagIcon,
  StarIcon,
  TruckIcon,
  ShieldCheckIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { categoryApi, productApi } from "@/api";
import SearchBar from "@/components/shared/SearchBar";

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryApi.getAll(),
  });

  const { data: productsData } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => productApi.getAll({ limit: 8, sort: "popular" }),
  });

  const categories = categoriesData?.data.data ?? [];
  const products = productsData?.data.data ?? [];

  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    requestAnimationFrame(() => {
      el.style.transition = "opacity 0.7s ease, transform 0.7s ease";
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
    });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* ─── Hero ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div ref={heroRef} className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="space-y-8">
            <Badge variant="secondary" className="w-fit">
              🇬🇭 Made for Ghana
            </Badge>

            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold tracking-tight leading-none">
                Shop local, <span className="text-primary">support</span>{" "}
                Ghanaian vendors
              </h1>
              <p className="text-lg text-muted-foreground max-w-md leading-relaxed">
                Discover thousands of products from verified local vendors
                across Ghana. Fast delivery, secure payments via Paystack.
              </p>
            </div>

            <SearchBar className="max-w-md" size="lg" />

            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <TruckIcon className="w-4 h-4 text-primary" weight="fill" />
                Fast delivery
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheckIcon
                  className="w-4 h-4 text-primary"
                  weight="fill"
                />
                Secure payments
              </div>
              <div className="flex items-center gap-2">
                <StarIcon className="w-4 h-4 text-primary" weight="fill" />
                Verified vendors
              </div>
            </div>
          </div>

          {/* Right — decorative grid */}
          <div className="relative hidden lg:block">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="rounded-2xl bg-muted h-48 overflow-hidden">
                  <div className="w-full h-full bg-linear-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <ShoppingBagIcon
                      className="w-12 h-12 text-primary/40"
                      weight="duotone"
                    />
                  </div>
                </div>
                <div className="rounded-2xl bg-muted h-32 overflow-hidden">
                  <div className="w-full h-full bg-linear-to-br from-emerald-100 to-emerald-50 flex items-center justify-center">
                    <span className="text-4xl">🛍️</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="rounded-2xl bg-muted h-32 overflow-hidden">
                  <div className="w-full h-full bg-linear-to-br from-amber-100 to-amber-50 flex items-center justify-center">
                    <span className="text-4xl">📦</span>
                  </div>
                </div>
                <div className="rounded-2xl bg-muted h-48 overflow-hidden">
                  <div className="w-full h-full bg-linear-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                    <span className="text-4xl">✨</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating stat card */}
            <div className="absolute -bottom-4 -left-4 bg-background border border-border rounded-xl p-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <StorefrontIcon
                    className="w-5 h-5 text-primary"
                    weight="duotone"
                  />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total vendors</p>
                  <p className="text-lg font-bold">500+</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Categories ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Shop by category
            </h2>
            <p className="text-muted-foreground mt-1">
              Find exactly what you're looking for
            </p>
          </div>
          <Link to="/categories">
            <Button variant="ghost" size="sm" className="gap-2">
              View all <ArrowRightIcon className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-muted animate-pulse h-28" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.id}
                to={`/products?categoryId=${category.id}`}
                className="group border border-border bg-card p-4 flex flex-col items-center gap-3 hover:border-primary hover:bg-primary/5 transition-all duration-200"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  {category.image ? (
                    <img
                      src={category.image.url}
                      alt={category.name}
                      className="w-8 h-8 object-cover rounded-full"
                    />
                  ) : (
                    <ShoppingBagIcon
                      className="w-6 h-6 text-primary"
                      weight="duotone"
                    />
                  )}
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium leading-tight">
                    {category.name}
                  </p>
                  {category._count && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {category._count.products} products
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ─── Featured Products ───────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Featured products
            </h2>
            <p className="text-muted-foreground mt-1">
              Most popular picks this week
            </p>
          </div>
          <Link to="/products">
            <Button variant="ghost" size="sm" className="gap-2">
              View all <ArrowRightIcon className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-muted animate-pulse h-72" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.slug}`}
                className="group border border-border bg-card overflow-hidden hover:border-primary hover:shadow-md transition-all duration-200"
              >
                <div className="aspect-square bg-muted overflow-hidden">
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
                </div>

                <div className="p-4 space-y-2">
                  <p className="text-xs text-muted-foreground truncate">
                    {product.vendor.storeName}
                  </p>
                  <p className="text-sm font-medium leading-tight line-clamp-2">
                    {product.name}
                  </p>
                  <div className="flex items-center justify-between">
                    <p className="text-base font-bold text-primary">
                      GHS {Number(product.price).toFixed(2)}
                    </p>
                    {product.stock === 0 && (
                      <Badge variant="secondary" className="text-xs">
                        Out of stock
                      </Badge>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ─── CTA Banner ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-2xl bg-primary p-12 text-center space-y-6">
          <h2 className="text-3xl font-bold text-primary-foreground">
            Ready to start selling?
          </h2>
          <p className="text-primary-foreground/80 max-w-md mx-auto">
            Join hundreds of Ghanaian vendors already selling on Rodtey. Set up
            your store in minutes.
          </p>
          <Link to="/register">
            <Button
              size="lg"
              variant="secondary"
              className="gap-2 font-semibold"
            >
              Create your store <ArrowRightIcon className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────── */}
      <footer className="border-t border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1 space-y-4">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <ShoppingBagIcon
                    className="w-4 h-4 text-primary-foreground"
                    weight="fill"
                  />
                </div>
                <span className="text-xl font-bold tracking-tight">Rodtey</span>
              </Link>
              <p className="text-sm text-muted-foreground">
                Ghana's marketplace for local vendors and buyers.
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold">Shop</p>
              <div className="space-y-2">
                <Link
                  to="/products"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  All products
                </Link>
                <Link
                  to="/categories"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Categories
                </Link>
                <Link
                  to="/vendors"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Vendors
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold">Sell</p>
              <div className="space-y-2">
                <Link
                  to="/vendor/create"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Start selling
                </Link>
                <Link
                  to="/vendor/dashboard"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Vendor dashboard
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold">Account</p>
              <div className="space-y-2">
                <Link
                  to="/login"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Register
                </Link>
                <Link
                  to="/orders"
                  className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  My orders
                </Link>
              </div>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Rodtey. Built in Ghana 🇬🇭
          </div>
        </div>
      </footer>
    </div>
  );
}
