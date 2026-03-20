import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { LockKeyIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import OrderSummary from "@/components/checkout/OrderSummary";
import { orderApi } from "@/api";
import { useCartStore, useAuthStore } from "@/store";
import type { ApiError } from "@/types";
import axios from "axios";

const checkoutSchema = z.object({
  fullName: z.string({ error: "Full name is required" }).min(2),
  phone: z
    .string({ error: "Phone is required" })
    .min(9, "Enter a valid phone number"),
  address: z.string({ error: "Address is required" }).min(3),
  city: z.string({ error: "City is required" }).min(2),
  country: z.string({ error: "Country is required" }).min(2),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name ?? "",
      country: "Ghana",
    },
  });

  const { mutate: createOrder, isPending } = useMutation({
    mutationFn: (data: CheckoutForm) =>
      orderApi.create({
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
        shippingAddress: data,
      }),
    onSuccess: (res) => {
      const orderId = res.data.data.id;
      clearCart();
      navigate(`/payment/confirm?orderId=${orderId}`);
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as ApiError;
        alert(data?.message || "Failed to create order");
      }
    },
  });

  const onSubmit = (data: CheckoutForm) => createOrder(data);

  if (items.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Checkout</h1>
        <p className="text-muted-foreground mt-1">
          Enter your shipping details to complete your order
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* ─── Shipping form ───────────────────────── */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <h2 className="font-semibold mb-6">Shipping address</h2>

            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup className="gap-4">
                <Field data-invalid={!!errors.fullName}>
                  <FieldLabel htmlFor="fullName">Full name</FieldLabel>
                  <Input
                    id="fullName"
                    placeholder="Roddrick Martey"
                    aria-invalid={!!errors.fullName}
                    {...register("fullName")}
                  />
                  <FieldError errors={[errors.fullName]} />
                </Field>

                <Field data-invalid={!!errors.phone}>
                  <FieldLabel htmlFor="phone">Phone number</FieldLabel>
                  <Input
                    id="phone"
                    placeholder="+233 24 000 0000"
                    aria-invalid={!!errors.phone}
                    {...register("phone")}
                  />
                  <FieldError errors={[errors.phone]} />
                </Field>

                <Field data-invalid={!!errors.address}>
                  <FieldLabel htmlFor="address">Street address</FieldLabel>
                  <Input
                    id="address"
                    placeholder="123 Independence Ave"
                    aria-invalid={!!errors.address}
                    {...register("address")}
                  />
                  <FieldError errors={[errors.address]} />
                </Field>

                <div className="grid grid-cols-2 gap-4">
                  <Field data-invalid={!!errors.city}>
                    <FieldLabel htmlFor="city">City</FieldLabel>
                    <Input
                      id="city"
                      placeholder="Accra"
                      aria-invalid={!!errors.city}
                      {...register("city")}
                    />
                    <FieldError errors={[errors.city]} />
                  </Field>

                  <Field data-invalid={!!errors.country}>
                    <FieldLabel htmlFor="country">Country</FieldLabel>
                    <Input
                      id="country"
                      placeholder="Ghana"
                      aria-invalid={!!errors.country}
                      {...register("country")}
                    />
                    <FieldError errors={[errors.country]} />
                  </Field>
                </div>

                {/* Payment note */}
                <div className="rounded-lg bg-muted/50 border border-border p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <LockKeyIcon
                      className="w-4 h-4 text-primary"
                      weight="duotone"
                    />
                    <p className="text-sm font-medium">
                      Secure payment via Paystack
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    You will be redirected to Paystack to complete your payment
                    securely after placing your order. We accept Mobile Money,
                    Visa, and Mastercard.
                  </p>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full gap-2"
                  disabled={isPending}
                >
                  <LockKeyIcon className="w-4 h-4" weight="fill" />
                  {isPending ? "Placing order..." : "Place order & pay"}
                </Button>
              </FieldGroup>
            </form>
          </div>
        </div>

        {/* ─── Order summary ───────────────────────── */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <OrderSummary />
          </div>
        </div>
      </div>
    </div>
  );
}
