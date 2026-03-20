import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  StorefrontIcon,
  MagnifyingGlassIcon,
  PackageIcon,
} from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { vendorApi } from "@/api";

export default function VendorsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["vendors", page, search],
    queryFn: () => vendorApi.getAll({ page, limit: 12, search }),
  });

  const vendors = data?.data.data ?? [];
  const pagination = data?.data.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vendors</h1>
          <p className="text-muted-foreground mt-1">
            {pagination?.total ?? 0} verified vendors on Rodtey
          </p>
        </div>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 w-full sm:w-auto"
        >
          <div className="relative flex-1 sm:w-64">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search vendors..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
        </form>
      </div>

      {/* ─── Grid ───────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-40 bg-muted animate-pulse" />
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <div className="border border-border py-24 text-center">
          <StorefrontIcon
            className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4"
            weight="duotone"
          />
          <p className="font-semibold text-muted-foreground">
            No vendors found
          </p>
          {search && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSearch("");
                setSearchInput("");
              }}
            >
              Clear search
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
          {vendors.map((vendor) => (
            <Link
              key={vendor.id}
              to={`/vendors/${vendor.id}`}
              className="group bg-card flex items-center gap-4 p-5 hover:bg-muted/30 transition-colors"
            >
              {/* Logo */}
              <div className="w-14 h-14 border border-border bg-muted overflow-hidden shrink-0">
                {vendor.logo?.url ? (
                  <img
                    src={vendor.logo.url}
                    alt={vendor.storeName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-primary/10 flex items-center justify-center">
                    <StorefrontIcon
                      className="w-6 h-6 text-primary"
                      weight="duotone"
                    />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                    {vendor.storeName}
                  </p>
                  <Badge
                    variant="outline"
                    className="text-xs shrink-0 bg-emerald-50 text-emerald-700 border-emerald-200"
                  >
                    Verified
                  </Badge>
                </div>
                {vendor.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {vendor.description}
                  </p>
                )}
                <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                  <PackageIcon className="w-3 h-3" weight="duotone" />
                  {vendor._count.products}{" "}
                  {vendor._count.products === 1 ? "product" : "products"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* ─── Pagination ─────────────────────────────── */}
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
    </div>
  );
}
