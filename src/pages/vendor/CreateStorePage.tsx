import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  StorefrontIcon,
  CheckCircleIcon,
  ShoppingBagIcon,
  TruckIcon,
  CurrencyDollarIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
  FieldDescription,
} from "@/components/ui/field";
import { vendorApi } from "@/api";
import { useAuthStore } from "@/store";
import type { ApiError } from "@/types";
import axios from "axios";

const createStoreSchema = z.object({
  storeName: z
    .string({ error: "Store name is required" })
    .min(2, "Store name must be at least 2 characters")
    .max(50, "Store name must be at most 50 characters")
    .trim(),
  description: z
    .string()
    .max(500, "Description must be at most 500 characters")
    .trim()
    .optional(),
});

type CreateStoreForm = z.infer<typeof createStoreSchema>;

const perks = [
  {
    icon: ShoppingBagIcon,
    title: "Reach thousands of buyers",
    description: "List your products to customers across Ghana",
  },
  {
    icon: CurrencyDollarIcon,
    title: "Get paid via Paystack",
    description: "Secure payouts directly to your Mobile Money or bank",
  },
  {
    icon: TruckIcon,
    title: "Manage orders easily",
    description: "Track and fulfill orders from your vendor dashboard",
  },
];

export default function CreateStorePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateStoreForm>({
    resolver: zodResolver(createStoreSchema),
  });

  const {
    mutate: createStore,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: (data: CreateStoreForm) => vendorApi.create(data),
    onSuccess: () => {
      // update role in auth store
      if (user) setUser({ ...user, role: "VENDOR" });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as ApiError;
        if (data?.validationError && data.fields) {
          Object.entries(data.fields).forEach(([field, message]) => {
            setError(field as keyof CreateStoreForm, { message });
          });
        }
      }
    },
  });

  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-emerald-50 flex items-center justify-center mx-auto mb-6">
          <CheckCircleIcon
            className="w-10 h-10 text-emerald-600"
            weight="fill"
          />
        </div>
        <h2 className="text-2xl font-bold">Store created!</h2>
        <p className="text-muted-foreground text-sm mt-2 mb-2">
          Your store has been submitted for review. You'll be notified once it's
          approved by our team.
        </p>
        <p className="text-xs text-muted-foreground mb-8">
          Approval usually takes less than 24 hours.
        </p>
        <div className="flex flex-col gap-3">
          <Button
            onClick={() => navigate("/vendor/dashboard")}
            className="w-full"
          >
            Go to dashboard
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/profile")}
            className="w-full"
          >
            Back to profile
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* ─── Header ─────────────────────────────────── */}
      <div className="text-center mb-12">
        <div className="w-14 h-14 bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <StorefrontIcon className="w-7 h-7 text-primary" weight="duotone" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Open your store on Rodtey
        </h1>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto">
          Join hundreds of Ghanaian vendors selling on Rodtey. Set up your store
          in minutes.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-12 items-start">
        {/* ─── Perks ──────────────────────────────── */}
        <div className="space-y-6">
          <h2 className="font-semibold text-lg">Why sell on Rodtey?</h2>
          {perks.map((perk) => {
            const Icon = perk.icon;
            return (
              <div key={perk.title} className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary" weight="duotone" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{perk.title}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {perk.description}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Steps */}
          <div className="bg-muted/50 border border-border p-5 mt-6">
            <p className="text-sm font-semibold mb-4">How it works</p>
            <div className="space-y-3">
              {[
                "Create your store",
                "Wait for approval (under 24h)",
                "Add your products",
                "Start receiving orders",
              ].map((step, i) => (
                <div key={step} className="flex items-center gap-3">
                  <div className="w-6 h-6 full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-sm text-muted-foreground">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Form ───────────────────────────────── */}
        <div className="border border-border bg-card p-6">
          <h2 className="font-semibold mb-6">Store details</h2>

          <form onSubmit={handleSubmit((data) => createStore(data))}>
            <FieldGroup className="gap-5">
              <Field data-invalid={!!errors.storeName}>
                <FieldLabel htmlFor="storeName">Store name</FieldLabel>
                <Input
                  id="storeName"
                  placeholder="e.g. Ama's Fashion Hub"
                  aria-invalid={!!errors.storeName}
                  {...register("storeName")}
                />
                <FieldDescription>
                  This is the name buyers will see. Choose something memorable.
                </FieldDescription>
                <FieldError errors={[errors.storeName]} />
              </Field>

              <Field data-invalid={!!errors.description}>
                <FieldLabel htmlFor="description">
                  Description{" "}
                  <span className="text-muted-foreground font-normal text-xs">
                    (optional)
                  </span>
                </FieldLabel>
                <Textarea
                  id="description"
                  placeholder="Tell buyers what you sell and what makes your store special..."
                  rows={4}
                  aria-invalid={!!errors.description}
                  {...register("description")}
                />
                <FieldDescription>Max 500 characters.</FieldDescription>
                <FieldError errors={[errors.description]} />
              </Field>

              <div className="bg-amber-50 border border-amber-200 p-4">
                <p className="text-xs text-amber-700 font-medium mb-1">
                  Before you submit
                </p>
                <p className="text-xs text-amber-600">
                  Your store will be reviewed by our team before going live.
                  Make sure your store name and description accurately represent
                  what you sell.
                </p>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full gap-2"
                disabled={isPending}
              >
                <StorefrontIcon className="w-4 h-4" weight="fill" />
                {isPending ? "Creating store..." : "Create my store"}
              </Button>
            </FieldGroup>
          </form>
        </div>
      </div>
    </div>
  );
}
