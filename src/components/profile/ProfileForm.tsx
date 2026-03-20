import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import type { UserProfile, ApiError } from "@/types";
import axios from "axios";

const profileSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters")
    .trim(),
  email: z
    .string({ error: "Email is required" })
    .email("Invalid email address")
    .trim(),
});

type ProfileForm = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  user: UserProfile;
}

export default function ProfileForm({ user }: ProfileFormProps) {
  const queryClient = useQueryClient();
  const { setUser } = useAuthStore();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
    },
  });

  const {
    mutate: updateProfile,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: (data: ProfileForm) => userApi.updateProfile(data),
    onSuccess: (res) => {
      const updated = res.data.data;
      setUser({
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        avatar: user.avatar?.url ?? null,
      });
      void queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as ApiError;
        if (data?.validationError && data.fields) {
          Object.entries(data.fields).forEach(([field, message]) => {
            setError(field as keyof ProfileForm, { message });
          });
        }
      }
    },
  });

  return (
    <form onSubmit={handleSubmit((data) => updateProfile(data))}>
      <FieldGroup className="gap-4">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <Input id="name" aria-invalid={!!errors.name} {...register("name")} />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email address</FieldLabel>
          <Input
            id="email"
            type="email"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={isPending || !isDirty}>
            {isPending ? "Saving..." : "Save changes"}
          </Button>
          {isSuccess && (
            <span className="text-sm text-emerald-600 font-medium">
              Saved successfully
            </span>
          )}
        </div>
      </FieldGroup>
    </form>
  );
}
