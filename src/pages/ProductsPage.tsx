import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MagnifyingGlassIcon, FunnelIcon, XIcon } from "@phosphor-icons/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import ProductCard from "@/components/products/ProductCard";
import ProductFilters from "@/components/products/ProductFilters";
import { productApi } from "@/api";
import type { ProductFilters as Filters } from "@/types";

const DEFAULT_FILTERS: Filters = {
  page: 1,
  limit: 12,
  sort: "newest",
};

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [filters, setFilters] = useState<Filters>({
    ...DEFAULT_FILTERS,
    categoryId: searchParams.get("categoryId") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });

  // sync filters to url
  useEffect(() => {
    const params: Record<string, string> = {};
    if (filters.search) params.search = filters.search;
    if (filters.categoryId) params.categoryId = filters.categoryId;
    if (filters.sort && filters.sort !== "newest") params.sort = filters.sort;
    if (filters.page && filters.page > 1) params.page = String(filters.page);
    if (filters.minPrice) params.minPrice = String(filters.minPrice);
    if (filters.maxPrice) params.maxPrice = String(filters.maxPrice);
    setSearchParams(params, { replace: true });
  }, [filters]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", filters],
    queryFn: () => productApi.getAll(filters),
    placeholderData: (prev) => prev,
  });

  const products = data?.data.data ?? [];
  const pagination = data?.data.pagination;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, search: search || undefined, page: 1 }));
  };

  const handleFiltersChange = (newFilters: Filters) => {
    setFilters((f) => ({ ...f, ...newFilters, page: 1 }));
  };

  const handleReset = () => {
    setSearch("");
    setFilters(DEFAULT_FILTERS);
  };

  const handlePage = (page: number) => {
    setFilters((f) => ({ ...f, page }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isFiltered =
    filters.categoryId ||
    filters.search ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.sort !== "newest";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Products</h1>
        <p className="text-muted-foreground mt-1">
          {pagination
            ? `${pagination.total} products found`
            : "Browse all products"}
        </p>
      </div>

      {/* ─── Search + Mobile filter trigger ─────────── */}
      <div className="flex items-center gap-3 mb-6">
        <form
          onSubmit={handleSearch}
          className="flex items-center gap-2 flex-1"
        >
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button type="submit" size="default">
            Search
          </Button>
          {filters.search && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1 text-muted-foreground"
              onClick={() => {
                setSearch("");
                setFilters((f) => ({ ...f, search: undefined, page: 1 }));
              }}
            >
              <XIcon className="w-3 h-3" />
              Clear
            </Button>
          )}
        </form>

        {/* Mobile filter trigger */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2 lg:hidden">
              <FunnelIcon className="w-4 h-4" />
              Filters
              {isFiltered && (
                <span className="w-2 h-2 bg-primary rounded-full" />
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <ProductFilters
                filters={filters}
                onChange={handleFiltersChange}
                onReset={handleReset}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex gap-8">
        {/* ─── Sidebar filters (desktop) ───────────── */}
        <aside className="hidden lg:block w-56 shrink-0">
          <ProductFilters
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleReset}
          />
        </aside>

        {/* ─── Products grid ───────────────────────── */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-muted animate-pulse h-72"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <MagnifyingGlassIcon className="w-12 h-12 text-muted-foreground/40 mb-4" />
              <p className="font-semibold">No products found</p>
              <p className="text-sm text-muted-foreground mt-1">
                Try adjusting your search or filters
              </p>
              {isFiltered && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-4"
                  onClick={handleReset}
                >
                  Clear all filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div
                className={`grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 transition-opacity duration-200 ${isFetching ? "opacity-60" : "opacity-100"}`}
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* ─── Pagination ──────────────────────── */}
              {pagination && pagination.pages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => handlePage((filters.page ?? 1) - 1)}
                  >
                    Previous
                  </Button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                      .filter(
                        (p) =>
                          p === 1 ||
                          p === pagination.pages ||
                          Math.abs(p - (filters.page ?? 1)) <= 1,
                      )
                      .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                        if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                          acc.push("...");
                        }
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p, i) =>
                        p === "..." ? (
                          <span
                            key={`ellipsis-${i}`}
                            className="px-1 text-muted-foreground text-sm"
                          >
                            ...
                          </span>
                        ) : (
                          <Button
                            key={p}
                            variant={filters.page === p ? "default" : "outline"}
                            size="sm"
                            className="w-9 h-9 p-0"
                            onClick={() => handlePage(p as number)}
                          >
                            {p}
                          </Button>
                        ),
                      )}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    onClick={() => handlePage((filters.page ?? 1) + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
