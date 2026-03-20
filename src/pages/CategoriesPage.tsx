import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ShoppingBagIcon, ArrowRightIcon } from "@phosphor-icons/react";
import { categoryApi } from "@/api";

export default function CategoriesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryApi.getAll(),
  });

  const categories = data?.data.data ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold tracking-tight">All categories</h1>
        <p className="text-muted-foreground mt-2">
          Browse products by category
        </p>
      </div>

      {/* ─── Grid ───────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-px bg-border">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-48 bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-px bg-border">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?categoryId=${category.id}`}
              className="group bg-card relative overflow-hidden flex flex-col"
            >
              {/* Image */}
              <div className="h-36 bg-muted overflow-hidden">
                {category.image ? (
                  <img
                    src={category.image.url}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-primary/5">
                    <ShoppingBagIcon
                      className="w-10 h-10 text-primary/20"
                      weight="duotone"
                    />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{category.name}</p>
                  {category._count && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {category._count.products}{" "}
                      {category._count.products === 1 ? "product" : "products"}
                    </p>
                  )}
                </div>
                <ArrowRightIcon className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-200" />
              </div>

              {/* Hover overlay */}
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary transition-colors pointer-events-none" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
