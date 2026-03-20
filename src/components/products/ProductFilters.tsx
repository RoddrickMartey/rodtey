import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { categoryApi } from "@/api";
import type { ProductFilters as Filters } from "@/types";

interface ProductFiltersProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
  onReset: () => void;
}

export default function ProductFilters({
  filters,
  onChange,
  onReset,
}: ProductFiltersProps) {
  const minRef = useRef<HTMLInputElement>(null);
  const maxRef = useRef<HTMLInputElement>(null);

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryApi.getAll(),
  });

  const categories = categoriesData?.data.data ?? [];

  const applyPrice = () => {
    const min = minRef.current?.value;
    const max = maxRef.current?.value;
    onChange({
      ...filters,
      minPrice: min ? Number(min) : undefined,
      maxPrice: max ? Number(max) : undefined,
      page: 1,
    });
  };

  const hasActiveFilters =
    filters.categoryId ||
    filters.minPrice ||
    filters.maxPrice ||
    (filters.sort && filters.sort !== "newest");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Filters</h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            className="h-auto py-1 px-2 text-xs text-muted-foreground gap-1"
            onClick={() => {
              // reset input values manually via refs
              if (minRef.current) minRef.current.value = "";
              if (maxRef.current) maxRef.current.value = "";
              onReset();
            }}
          >
            <XIcon className="w-3 h-3" />
            Clear all
          </Button>
        )}
      </div>

      {/* Sort */}
      <Field>
        <FieldLabel>Sort by</FieldLabel>
        <Select
          value={filters.sort ?? "newest"}
          onValueChange={(value) =>
            onChange({ ...filters, sort: value as Filters["sort"], page: 1 })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="popular">Most popular</SelectItem>
            <SelectItem value="price_asc">Price: low to high</SelectItem>
            <SelectItem value="price_desc">Price: high to low</SelectItem>
          </SelectContent>
        </Select>
      </Field>

      {/* Category */}
      <Field>
        <FieldLabel>Category</FieldLabel>
        <Select
          value={filters.categoryId ?? "all"}
          onValueChange={(value) =>
            onChange({
              ...filters,
              categoryId: value === "all" ? undefined : value,
              page: 1,
            })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {/* Price range */}
      <Field>
        <FieldLabel>Price range (GHS)</FieldLabel>
        <div className="flex items-center gap-2">
          <Input
            ref={minRef}
            type="number"
            placeholder="Min"
            defaultValue={filters.minPrice ?? ""}
            onBlur={applyPrice}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            min={0}
            className="h-9"
          />
          <span className="text-muted-foreground text-sm shrink-0">to</span>
          <Input
            ref={maxRef}
            type="number"
            placeholder="Max"
            defaultValue={filters.maxPrice ?? ""}
            onBlur={applyPrice}
            onKeyDown={(e) => e.key === "Enter" && applyPrice()}
            min={0}
            className="h-9"
          />
        </div>
      </Field>
    </div>
  );
}
