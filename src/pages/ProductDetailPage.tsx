import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  StarIcon,
  StorefrontIcon,
  PackageIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ImageGallery from "@/components/products/ImageGallery";
import ReviewCard from "@/components/products/ReviewCard";
import AddToCart from "@/components/products/AddToCart";
import ProductCard from "@/components/products/ProductCard";
import { productApi, reviewApi } from "@/api";
import type { ProductListItem } from "@/types";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => productApi.getBySlug(slug!),
    enabled: !!slug,
  });

  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", data?.data.data.id],
    queryFn: () => reviewApi.getByProduct(data!.data.data.id, { limit: 10 }),
    enabled: !!data?.data.data.id,
  });

  const { data: relatedData } = useQuery({
    queryKey: ["products", "related", data?.data.data.category.id],
    queryFn: () =>
      productApi.getAll({
        categoryId: data!.data.data.category.id,
        limit: 4,
      }),
    enabled: !!data?.data.data.category.id,
  });

  const product = data?.data.data;
  const reviews = reviewsData?.data.data ?? [];
  const averageRating = reviewsData?.data.meta?.averageRating ?? 0;
  const totalReviews = reviewsData?.data.pagination?.total ?? 0;
  const related =
    relatedData?.data.data.filter((p) => p.id !== product?.id).slice(0, 4) ??
    [];

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="aspect-square rounded-xl bg-muted animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-muted rounded animate-pulse w-3/4" />
            <div className="h-6 bg-muted rounded animate-pulse w-1/4" />
            <div className="h-24 bg-muted rounded animate-pulse" />
            <div className="h-12 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <PackageIcon
          className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4"
          weight="duotone"
        />
        <h2 className="text-xl font-semibold">Product not found</h2>
        <p className="text-muted-foreground mt-2 mb-6">
          This product may have been removed or is no longer available.
        </p>
        <Link to="/products">
          <Button variant="outline" className="gap-2">
            <ArrowLeftIcon className="w-4 h-4" />
            Back to products
          </Button>
        </Link>
      </div>
    );
  }

  // cast to ProductListItem for AddToCart
  const productForCart: ProductListItem = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    stock: product.stock,
    createdAt: product.createdAt,
    images: product.images,
    category: product.category,
    vendor: product.vendor,
    isActive: product.isActive,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* ─── Breadcrumb ──────────────────────────────── */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link to="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link
          to="/products"
          className="hover:text-foreground transition-colors"
        >
          Products
        </Link>
        <span>/</span>
        <Link
          to={`/products?categoryId=${product.category.id}`}
          className="hover:text-foreground transition-colors"
        >
          {product.category.name}
        </Link>
        <span>/</span>
        <span className="text-foreground truncate max-w-50">
          {product.name}
        </span>
      </div>

      {/* ─── Main grid ──────────────────────────────── */}
      <div className="grid lg:grid-cols-2 gap-12 mb-16">
        {/* Left — images */}
        <ImageGallery images={product.images} productName={product.name} />

        {/* Right — info */}
        <div className="flex flex-col gap-5">
          {/* Vendor */}
          <Link
            to={`/vendors/${product.vendor.id}`}
            className="flex items-center gap-2 w-fit text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            {product.vendor.logo?.url ? (
              <img
                src={product.vendor.logo.url}
                alt={product.vendor.storeName}
                className="w-6 h-6 rounded-full object-cover"
              />
            ) : (
              <StorefrontIcon className="w-4 h-4" weight="duotone" />
            )}
            {product.vendor.storeName}
          </Link>

          {/* Name */}
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight leading-tight">
            {product.name}
          </h1>

          {/* Rating */}
          {totalReviews > 0 && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarIcon
                    key={i}
                    className="w-4 h-4"
                    weight={i < Math.round(averageRating) ? "fill" : "regular"}
                    style={{
                      color:
                        i < Math.round(averageRating) ? "#f59e0b" : undefined,
                    }}
                  />
                ))}
              </div>
              <span className="text-sm font-medium">
                {averageRating.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">
                ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-primary">
              GHS {Number(product.price).toFixed(2)}
            </span>
          </div>

          {/* Stock badge */}
          <div>
            {product.stock > 0 ? (
              <Badge
                variant="secondary"
                className="text-emerald-700 bg-emerald-50 border-emerald-200"
              >
                {product.stock < 10 ? `Only ${product.stock} left` : "In stock"}
              </Badge>
            ) : (
              <Badge variant="secondary">Out of stock</Badge>
            )}
          </div>

          <Separator />

          {/* Add to cart */}
          <AddToCart product={productForCart} />

          <Separator />

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center gap-1 text-center p-3  bg-muted/50">
              <TruckIcon className="w-5 h-5 text-primary" weight="duotone" />
              <span className="text-xs text-muted-foreground">
                Fast delivery
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center p-3  bg-muted/50">
              <ShieldCheckIcon
                className="w-5 h-5 text-primary"
                weight="duotone"
              />
              <span className="text-xs text-muted-foreground">
                Secure payment
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center p-3  bg-muted/50">
              <StorefrontIcon
                className="w-5 h-5 text-primary"
                weight="duotone"
              />
              <span className="text-xs text-muted-foreground">
                Verified vendor
              </span>
            </div>
          </div>

          {/* Category */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Category:</span>
            <Link
              to={`/products?categoryId=${product.category.id}`}
              className="text-primary hover:underline"
            >
              {product.category.name}
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Tabs — description + reviews ──────────── */}
      <Tabs defaultValue="description" className="mb-16">
        <TabsList>
          <TabsTrigger value="description">Description</TabsTrigger>
          <TabsTrigger value="reviews">
            Reviews {totalReviews > 0 && `(${totalReviews})`}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="description" className="mt-6">
          <div className="prose prose-sm max-w-none text-muted-foreground leading-relaxed">
            <p>{product.description}</p>
          </div>
        </TabsContent>

        <TabsContent value="reviews" className="mt-6">
          {reviews.length === 0 ? (
            <div className="text-center py-12">
              <StarIcon
                className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3"
                weight="duotone"
              />
              <p className="text-muted-foreground">No reviews yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Be the first to review this product
              </p>
            </div>
          ) : (
            <div className="max-w-2xl">
              {/* Average */}
              <div className="flex items-center gap-4 mb-6 p-4 rounded-xl bg-muted/50">
                <span className="text-4xl font-bold">
                  {averageRating.toFixed(1)}
                </span>
                <div>
                  <div className="flex items-center gap-0.5 mb-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon
                        key={i}
                        className="w-5 h-5"
                        weight={
                          i < Math.round(averageRating) ? "fill" : "regular"
                        }
                        style={{
                          color:
                            i < Math.round(averageRating)
                              ? "#f59e0b"
                              : undefined,
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Based on {totalReviews}{" "}
                    {totalReviews === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>

              {/* Review list */}
              <div>
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ─── Related products ────────────────────────── */}
      {related.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold tracking-tight">
              Related products
            </h2>
            <Link to={`/products?categoryId=${product.category.id}`}>
              <Button variant="ghost" size="sm" className="gap-2">
                View all
                <ArrowLeftIcon className="w-4 h-4 rotate-180" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
