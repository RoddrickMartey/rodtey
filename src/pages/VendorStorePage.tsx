import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  StorefrontIcon,
  PackageIcon,
  ArrowLeftIcon,
  ChatCircleIcon,
  CalendarIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/components/products/ProductCard";
import { vendorApi, productApi } from "@/api";
import { useAuthStore } from "@/store";

export default function VendorStorePage() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const [page, setPage] = useState(1);

  const { data: vendorData, isLoading: isLoadingVendor } = useQuery({
    queryKey: ["vendor", id],
    queryFn: () => vendorApi.getById(id!),
    enabled: !!id,
  });

  const { data: productsData, isLoading: isLoadingProducts } = useQuery({
    queryKey: ["products", "vendor", id, page],
    queryFn: () => productApi.getAll({ vendorId: id, page, limit: 12 }),
    enabled: !!id,
  });

  const vendor = vendorData?.data.data;
  const products = productsData?.data.data ?? [];
  const pagination = productsData?.data.pagination;

  const isOwnStore = user?.id === vendor?.userId;

  if (isLoadingVendor) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-48 bg-muted animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-64 bg-muted animate-pulse" />
          ))}
        </div>
      </div>
    );
  }
  console.log(vendor);

  if (!vendor) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <StorefrontIcon
          className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4"
          weight="duotone"
        />
        <h2 className="text-xl font-semibold">Store not found</h2>
        <p className="text-muted-foreground mt-2 mb-6">
          This store may have been removed or is no longer available.
        </p>
        <Link to="/products">
          <Button variant="outline" className="gap-2">
            <ArrowLeftIcon className="w-4 h-4" />
            Browse products
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ─── Store header ────────────────────────────── */}
      <div className="border border-border bg-card mb-8 overflow-hidden">
        {/* Banner — 3:1 ratio using aspect-[3/1] */}
        <div className="w-full aspect-3/1 bg-muted overflow-hidden">
          {vendor.banner?.url ? (
            <img
              src={vendor.banner.url}
              alt={`${vendor.storeName} banner`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-linear-to-br from-primary/10 to-primary/5" />
          )}
        </div>

        {/* Store info */}
        <div className="px-6 pb-6">
          {/* Logo — overlaps banner */}
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="w-24 h-24 border-4 border-background bg-background overflow-hidden shrink-0">
              {vendor.logo?.url ? (
                <img
                  src={vendor.logo.url}
                  alt={vendor.storeName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                  <StorefrontIcon
                    className="w-10 h-10 text-primary"
                    weight="duotone"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 mt-14">
              {isOwnStore ? (
                <Link to="/vendor/settings">
                  <Button variant="outline" size="sm">
                    Edit store
                  </Button>
                </Link>
              ) : isAuthenticated ? (
                <Link to={`/messages?partnerId=${vendor.userId}`}>
                  <Button variant="outline" size="sm" className="gap-2">
                    <ChatCircleIcon className="w-4 h-4" />
                    Message vendor
                  </Button>
                </Link>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight">
                {vendor.storeName}
              </h1>
              <Badge
                variant="outline"
                className={
                  vendor.status === "APPROVED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-xs"
                    : "bg-amber-50 text-amber-700 border-amber-200 text-xs"
                }
              >
                {vendor.status === "APPROVED"
                  ? "Verified vendor"
                  : vendor.status}
              </Badge>
            </div>

            {vendor.description && (
              <p className="text-sm text-muted-foreground max-w-2xl">
                {vendor.description}
              </p>
            )}

            <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
              <div className="flex items-center gap-1.5">
                <PackageIcon className="w-3.5 h-3.5" weight="duotone" />
                {pagination?.total ?? 0} products
              </div>
              <div className="flex items-center gap-1.5">
                <CalendarIcon className="w-3.5 h-3.5" weight="duotone" />
                Member since{" "}
                {new Date(vendor.createdAt).toLocaleDateString("en-GH", {
                  month: "short",
                  year: "numeric",
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Products ────────────────────────────────── */}
      <div>
        <h2 className="text-lg font-bold tracking-tight mb-6">
          Products{" "}
          {pagination?.total ? (
            <span className="text-muted-foreground font-normal text-sm">
              ({pagination.total})
            </span>
          ) : null}
        </h2>

        {isLoadingProducts ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-64 bg-muted animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-border py-16 text-center">
            <PackageIcon
              className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3"
              weight="duotone"
            />
            <p className="text-sm text-muted-foreground">
              No products listed yet
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10">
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
          </>
        )}
      </div>
    </div>
  );
}
