import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import {
  ShoppingBagIcon,
  EyeIcon,
  EyeSlashIcon,
  StorefrontIcon,
  UserIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { authApi } from "@/api";
import type { ApiError } from "@/types";
import axios from "axios";
import { cn } from "@/lib/utils";

const registerSchema = z
  .object({
    name: z
      .string({ error: "Name is required" })
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be at most 50 characters"),
    email: z.email("Invalid email address"),
    password: z
      .string({ error: "Password is required" })
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string({
      error: "Please confirm your password",
    }),
    role: z.enum(["USER", "VENDOR"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "USER",
    },
  });

  const selectedRole = watch("role");

  const { mutate: registerUser, isPending } = useMutation({
    mutationFn: (data: RegisterForm) =>
      authApi.register({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
      }),
    onSuccess: () => {
      navigate("/login?registered=true");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as ApiError;
        if (data?.validationError && data.fields) {
          Object.entries(data.fields).forEach(([field, message]) => {
            setError(field as keyof RegisterForm, { message });
          });
        } else {
          setServerError(data?.message || "Something went wrong");
        }
      }
    },
  });

  const onSubmit = (data: RegisterForm) => {
    setServerError(null);
    registerUser(data);
  };

  return (
    <div className="w-full max-w-md px-4 my-10">
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <Link to="/" className="flex items-center gap-2 mb-6">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
            <ShoppingBagIcon
              className="w-5 h-5 text-primary-foreground"
              weight="fill"
            />
          </div>
          <span className="text-2xl font-bold tracking-tight">Rodtey</span>
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          Create your account
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Join thousands of Ghanaians on Rodtey
        </p>
      </div>

      {/* Role selector */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <Card
          className={cn(
            "cursor-pointer border-2 transition-all duration-200",
            selectedRole === "USER"
              ? "border-primary bg-primary/5"
              : "border-border hover:border-muted-foreground/30",
          )}
          onClick={() => setValue("role", "USER")}
        >
          <CardContent className="flex flex-col items-center gap-2 py-4 px-3">
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center",
                selectedRole === "USER" ? "bg-primary/10" : "bg-muted",
              )}
            >
              <UserIcon
                className={cn(
                  "w-5 h-5",
                  selectedRole === "USER"
                    ? "text-primary"
                    : "text-muted-foreground",
                )}
                weight="duotone"
              />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold">Buyer</p>
              <p className="text-xs text-muted-foreground">Shop products</p>
            </div>
          </CardContent>
        </Card>

        <Card
          className={cn(
            "cursor-pointer border-2 transition-all duration-200",
            selectedRole === "VENDOR"
              ? "border-primary bg-primary/5"
              : "border-border hover:border-muted-foreground/30",
          )}
          onClick={() => setValue("role", "VENDOR")}
        >
          <CardContent className="flex flex-col items-center gap-2 py-4 px-3">
            <div
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center",
                selectedRole === "VENDOR" ? "bg-primary/10" : "bg-muted",
              )}
            >
              <StorefrontIcon
                className={cn(
                  "w-5 h-5",
                  selectedRole === "VENDOR"
                    ? "text-primary"
                    : "text-muted-foreground",
                )}
                weight="duotone"
              />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold">Vendor</p>
              <p className="text-xs text-muted-foreground">Sell products</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          {serverError && (
            <div className="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3">
              {serverError}
            </div>
          )}

          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              id="name"
              placeholder="Roddrick Martey"
              aria-invalid={!!errors.name}
              disabled={isPending}
              {...register("name")}
            />
            <FieldError errors={[errors.name]} />
          </Field>

          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email address</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="roddrick@example.com"
              aria-invalid={!!errors.email}
              disabled={isPending}
              {...register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>

          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                className="pr-10"
                aria-invalid={!!errors.password}
                disabled={isPending}
                {...register("password")}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowPassword((v) => !v)}
                disabled={isPending}
              >
                {showPassword ? (
                  <EyeSlashIcon className="w-4 h-4" />
                ) : (
                  <EyeIcon className="w-4 h-4" />
                )}
              </button>
            </div>
            <FieldError errors={[errors.password]} />
          </Field>

          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter your password"
                className="pr-10"
                aria-invalid={!!errors.confirmPassword}
                disabled={isPending}
                {...register("confirmPassword")}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowConfirm((v) => !v)}
                disabled={isPending}
              >
                {showConfirm ? (
                  <EyeSlashIcon className="w-4 h-4" />
                ) : (
                  <EyeIcon className="w-4 h-4" />
                )}
              </button>
            </div>
            <FieldError errors={[errors.confirmPassword]} />
          </Field>

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? "Creating account..." : "Create account"}
          </Button>
        </FieldGroup>
      </form>

      <p className="text-center text-sm text-muted-foreground mt-6">
        Already have an account?{" "}
        <Link to="/login" className="text-primary font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
