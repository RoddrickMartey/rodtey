import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  PencilSimpleIcon,
  TrashIcon,
  EyeIcon,
  EyeSlashIcon,
  ShoppingBagIcon,
  ImageIcon,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { productApi } from "@/api";
import type { ProductListItem } from "@/types";
import { Spinner } from "../ui/spinner";

interface ProductTableProps {
  products: ProductListItem[];
  onEdit: (product: ProductListItem) => void;
}

export default function ProductTable({ products, onEdit }: ProductTableProps) {
  const queryClient = useQueryClient();

  const { mutate: toggleStatus, isPending: toggleStatusPending } = useMutation({
    mutationFn: (id: string) => productApi.toggle(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
    },
  });

  const { mutate: deleteProduct, isPending: toggleDeletePending } = useMutation(
    {
      mutationFn: (id: string) => productApi.delete(id),
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
      },
    },
  );

  if (products.length === 0) {
    return (
      <div className="py-16 text-center">
        <ShoppingBagIcon
          className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3"
          weight="duotone"
        />
        <p className="text-sm text-muted-foreground">No products yet</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4 w-12" />
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Product
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Category
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Price
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Stock
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Images
            </th>
            <th className="text-left text-xs text-muted-foreground font-medium py-3 pr-4">
              Status
            </th>
            <th className="text-right text-xs text-muted-foreground font-medium py-3">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr
              key={product.id}
              className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
            >
              {/* Thumbnail */}
              <td className="py-3 pr-4">
                <div className="w-10 h-10 bg-muted border border-border overflow-hidden shrink-0">
                  {product.images[0] ? (
                    <img
                      src={product.images[0].url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <ShoppingBagIcon
                        className="w-4 h-4 text-muted-foreground/30"
                        weight="duotone"
                      />
                    </div>
                  )}
                </div>
              </td>

              {/* Name */}
              <td className="py-3 pr-4">
                <Link
                  to={`/products/${product.slug}`}
                  className="font-medium hover:text-primary transition-colors line-clamp-1 max-w-50 block"
                  target="_blank"
                >
                  {product.name}
                </Link>
              </td>

              {/* Category */}
              <td className="py-3 pr-4 text-muted-foreground text-xs">
                {product.category.name}
              </td>

              {/* Price */}
              <td className="py-3 pr-4 font-semibold">
                GHS {Number(product.price).toFixed(2)}
              </td>

              {/* Stock */}
              <td className="py-3 pr-4">
                <span
                  className={
                    product.stock === 0
                      ? "text-red-600 font-medium text-xs"
                      : product.stock < 5
                        ? "text-amber-600 font-medium text-xs"
                        : "text-muted-foreground text-xs"
                  }
                >
                  {product.stock === 0 ? "Out of stock" : product.stock}
                </span>
              </td>

              {/* Images link */}
              <td className="py-3 pr-4">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Link
                      to={`/vendor/products/${product.slug}/images`}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors w-fit"
                    >
                      <ImageIcon className="w-3.5 h-3.5" weight="duotone" />
                      {product.images.length}/5
                    </Link>
                  </TooltipTrigger>
                  <TooltipContent>Manage images</TooltipContent>
                </Tooltip>
              </td>

              {/* Status */}
              <td className="py-3 pr-4">
                <Badge
                  variant="outline"
                  className={`text-xs ${
                    product.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-gray-50 text-gray-500 border-gray-200"
                  }`}
                >
                  {product.isActive ? "Active" : "Hidden"}
                </Badge>
              </td>

              {/* Actions */}
              <td className="py-3">
                <div className="flex items-center justify-end gap-1">
                  {/* Toggle visibility */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-muted-foreground hover:text-foreground"
                        onClick={() => toggleStatus(product.id)}
                        disabled={toggleStatusPending}
                      >
                        {toggleStatusPending ? (
                          <Spinner />
                        ) : product.isActive ? (
                          <EyeSlashIcon className="w-4 h-4" />
                        ) : (
                          <EyeIcon className="w-4 h-4" />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      {product.isActive ? "Hide product" : "Show product"}
                    </TooltipContent>
                  </Tooltip>

                  {/* Edit */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-muted-foreground hover:text-foreground"
                        onClick={() => onEdit(product)}
                      >
                        <PencilSimpleIcon className="w-4 h-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit product</TooltipContent>
                  </Tooltip>

                  {/* Delete */}
                  <Dialog>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 text-muted-foreground hover:text-destructive"
                            disabled={toggleDeletePending}
                          >
                            {toggleDeletePending ? (
                              <Spinner />
                            ) : (
                              <TrashIcon className="w-4 h-4" />
                            )}
                          </Button>
                        </DialogTrigger>
                      </TooltipTrigger>
                      <TooltipContent>Delete product</TooltipContent>
                    </Tooltip>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Delete product?</DialogTitle>
                        <DialogDescription>
                          This will permanently delete "{product.name}" and all
                          its images. This action cannot be undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline">Cancel</Button>
                        <Button
                          variant="destructive"
                          onClick={() => deleteProduct(product.id)}
                        >
                          Delete
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
