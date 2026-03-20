import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { userApi } from "@/api";
import { useAuthStore } from "@/store";
import type { ApiError } from "@/types";
import axios from "axios";

const passwordSchema = z
  .object({
    currentPassword: z.string({ error: "Current password is required" }),
    newPassword: z
      .string({ error: "New password is required" })
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string({ error: "Please confirm your password" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

// ─── Extracted outside to prevent remount on render ─────
interface PasswordInputProps {
  id: string;
  show: boolean;
  onToggle: () => void;
  placeholder: string;
  hasError: boolean;
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
}

function PasswordInput({
  id,
  show,
  onToggle,
  placeholder,
  hasError,
  inputProps,
}: PasswordInputProps) {
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        className="pr-10"
        aria-invalid={hasError}
        {...inputProps}
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        onClick={onToggle}
      >
        {show ? (
          <EyeSlashIcon className="w-4 h-4" />
        ) : (
          <EyeIcon className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────
export default function PasswordForm() {
  const navigate = useNavigate();
  const { clearUser } = useAuthStore();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const { mutate: changePassword, isPending } = useMutation({
    mutationFn: (data: PasswordForm) =>
      userApi.changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      }),
    onSuccess: () => {
      clearUser();
      navigate("/login?message=password_changed");
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as ApiError;
        if (data?.validationError && data.fields) {
          Object.entries(data.fields).forEach(([field, message]) => {
            setError(field as keyof PasswordForm, { message });
          });
        } else if (error.response?.status === 401) {
          setError("currentPassword", {
            message: "Current password is incorrect",
          });
        }
      }
    },
  });

  return (
    <form onSubmit={handleSubmit((data) => changePassword(data))}>
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.currentPassword}>
          <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
          <PasswordInput
            id="currentPassword"
            show={showCurrent}
            onToggle={() => setShowCurrent((v) => !v)}
            placeholder="Enter current password"
            hasError={!!errors.currentPassword}
            inputProps={register("currentPassword")}
          />
          <FieldError errors={[errors.currentPassword]} />
        </Field>

        <Field data-invalid={!!errors.newPassword}>
          <FieldLabel htmlFor="newPassword">New password</FieldLabel>
          <PasswordInput
            id="newPassword"
            show={showNew}
            onToggle={() => setShowNew((v) => !v)}
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            hasError={!!errors.newPassword}
            inputProps={register("newPassword")}
          />
          <FieldError errors={[errors.newPassword]} />
        </Field>

        <Field data-invalid={!!errors.confirmPassword}>
          <FieldLabel htmlFor="confirmPassword">
            Confirm new password
          </FieldLabel>
          <PasswordInput
            id="confirmPassword"
            show={showConfirm}
            onToggle={() => setShowConfirm((v) => !v)}
            placeholder="Re-enter new password"
            hasError={!!errors.confirmPassword}
            inputProps={register("confirmPassword")}
          />
          <FieldError errors={[errors.confirmPassword]} />
        </Field>

        <div className="flex items-center gap-3">
          <Button type="submit" variant="outline" disabled={isPending}>
            {isPending ? "Changing..." : "Change password"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => reset()}>
            Cancel
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
