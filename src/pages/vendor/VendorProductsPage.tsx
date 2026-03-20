import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlusIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProductTable from "@/components/vendor/ProductTable";
import ProductFormModal from "@/components/vendor/ProductFormModal";
import { productApi } from "@/api";
import type { ProductListItem } from "@/types";

export default function VendorProductsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<ProductListItem | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["products", "me", page],
    queryFn: () => productApi.getMe({ page, limit: 10 }),
  });

  const products = data?.data.data ?? [];
  const pagination = data?.data.pagination;

  const filtered = search
    ? products.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()),
      )
    : products;

  const handleEdit = (product: ProductListItem) => {
    setEditProduct(product);
    setFormModalOpen(true);
  };

  const handleFormClose = () => {
    setFormModalOpen(false);
    setEditProduct(null);
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {pagination?.total ?? 0} products in your store
          </p>
        </div>
        <Button
          size="sm"
          className="gap-2"
          onClick={() => {
            setEditProduct(null);
            setFormModalOpen(true);
          }}
        >
          <PlusIcon className="w-4 h-4" weight="bold" />
          Add product
        </Button>
      </div>

      {/* ─── Search ─────────────────────────────────── */}
      <div className="relative max-w-sm">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* ─── Table ──────────────────────────────────── */}
      <div className="border border-border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-muted animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="p-4">
            <ProductTable products={filtered} onEdit={handleEdit} />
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

      {/* ─── Product form modal ──────────────────────── */}
      <ProductFormModal
        open={formModalOpen}
        onClose={handleFormClose}
        product={editProduct}
      />
    </div>
  );
}
