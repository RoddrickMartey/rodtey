import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
  FieldDescription,
} from "@/components/ui/field";
import { productApi, categoryApi } from "@/api";
import type { ApiError, ProductListItem } from "@/types";
import axios from "axios";

const productSchema = z.object({
  name: z
    .string({ error: "Please enter a product name" })
    .min(2, "Product name must be at least 2 characters")
    .max(100, "Product name cannot exceed 100 characters")
    .trim(),

  description: z
    .string({ error: "Please add a product description" })
    .min(10, "Description should be at least 10 characters")
    .trim(),

  price: z
    .number({
      error: "Please enter a price",
    })
    .positive("Price must be greater than 0"),

  stock: z
    .number({
      error: "Please enter available stock",
    })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be less than 0"),

  categoryId: z
    .string({ error: "Please select a category" })
    .min(1, "Please select a category"),
});

type ProductForm = z.infer<typeof productSchema>;

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  product?: ProductListItem | null;
}

export default function ProductFormModal({
  open,
  onClose,
  product,
}: ProductFormModalProps) {
  const queryClient = useQueryClient();
  const isEdit = !!product;

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: () => categoryApi.getAll(),
  });

  const categories = categoriesData?.data.data ?? [];

  const {
    register,
    handleSubmit,
    setValue,
    control,
    setError,
    reset,
    formState: { errors },
  } = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      stock: 0,
      categoryId: "",
    },
  });

  // use useWatch instead of watch to avoid memoization issues
  const selectedCategory = useWatch({ control, name: "categoryId" });

  // populate form when editing
  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: "",
        price: Number(product.price), // important
        stock: product.stock,
        categoryId: product.category.id ?? "",
      });
    } else {
      reset({ name: "", description: "", price: 0, stock: 0, categoryId: "" });
    }
  }, [product, reset]);

  const handleError = (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const data = error.response?.data as ApiError;
      if (data?.validationError && data.fields) {
        Object.entries(data.fields).forEach(([field, message]) => {
          setError(field as keyof ProductForm, { message });
        });
      }
    }
  };

  const { mutate: createProduct, isPending: isCreating } = useMutation({
    mutationFn: (data: ProductForm) => productApi.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
      onClose();
      reset();
    },
    onError: handleError,
  });

  const { mutate: updateProduct, isPending: isUpdating } = useMutation({
    mutationFn: (data: ProductForm) => productApi.update(product!.id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["products", "me"] });
      onClose();
    },
    onError: handleError,
  });

  const onSubmit = (data: ProductForm) => {
    if (isEdit) {
      updateProduct(data);
    } else {
      createProduct(data);
    }
  };

  const isPending = isCreating || isUpdating;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit product" : "Add new product"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup className="gap-4 mt-2">
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Product name</FieldLabel>
              <Input
                id="name"
                placeholder="e.g. Ankara Wrap Dress"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError errors={[errors.name]} />
            </Field>

            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                placeholder="Describe your product — material, size, features..."
                rows={3}
                aria-invalid={!!errors.description}
                {...register("description")}
              />
              <FieldError errors={[errors.description]} />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field data-invalid={!!errors.price}>
                <FieldLabel htmlFor="price">Price (GHS)</FieldLabel>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  aria-invalid={!!errors.price}
                  {...register("price", { valueAsNumber: true })}
                />
                <FieldError errors={[errors.price]} />
              </Field>

              <Field data-invalid={!!errors.stock}>
                <FieldLabel htmlFor="stock">Stock</FieldLabel>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  placeholder="0"
                  aria-invalid={!!errors.stock}
                  {...register("stock", { valueAsNumber: true })}
                />
                <FieldError errors={[errors.stock]} />
              </Field>
            </div>

            <Field data-invalid={!!errors.categoryId}>
              <FieldLabel>Category</FieldLabel>
              <Select
                value={selectedCategory}
                onValueChange={(v) => setValue("categoryId", v)}
              >
                <SelectTrigger aria-invalid={!!errors.categoryId}>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[errors.categoryId]} />
            </Field>

            {!isEdit && (
              <div className="bg-muted/50 border border-border p-3">
                <FieldDescription>
                  After creating the product you can add images from the
                  products list.
                </FieldDescription>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="flex-1">
                {isPending
                  ? isEdit
                    ? "Saving..."
                    : "Creating..."
                  : isEdit
                    ? "Save changes"
                    : "Create product"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  );
}
