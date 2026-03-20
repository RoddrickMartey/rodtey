import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  UserIcon,
  LockKeyIcon,
  StorefrontIcon,
  PackageIcon,
  StarIcon,
  TrashIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import AvatarUpload from "@/components/profile/AvatarUpload";
import ProfileForm from "@/components/profile/ProfileForm";
import PasswordForm from "@/components/profile/PasswordForm";
import { userApi } from "@/api";
import { useAuthStore } from "@/store";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const deleteSchema = z.object({
  password: z.string({ error: "Password is required" }),
});

export default function ProfilePage() {
  const { clearUser } = useAuthStore();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: () => userApi.getProfile(),
  });

  const profile = data?.data.data;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(deleteSchema) });

  const { mutate: deleteAccount, isPending: isDeleting } = useMutation({
    mutationFn: (password: string) => userApi.deleteAccount(password),
    onSuccess: () => {
      clearUser();
      navigate("/");
    },
  });

  if (isLoading || !profile) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="h-8 bg-muted rounded animate-pulse w-32" />
        <div className="h-32 bg-muted rounded-xl animate-pulse" />
        <div className="h-48 bg-muted rounded-xl animate-pulse" />
      </div>
    );
  }

  const roleColors: Record<string, string> = {
    USER: "bg-blue-50 text-blue-700 border-blue-200",
    VENDOR: "bg-emerald-50 text-emerald-700 border-emerald-200",
    ADMIN: "bg-purple-50 text-purple-700 border-purple-200",
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My profile</h1>
        <p className="text-muted-foreground mt-1">
          Manage your account settings
        </p>
      </div>

      {/* ─── Avatar + basic info ─────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <UserIcon className="w-4 h-4 text-primary" weight="duotone" />
          <h2 className="font-semibold">Profile photo</h2>
        </div>
        <AvatarUpload user={profile} />

        <Separator />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <PackageIcon
              className="w-5 h-5 text-primary mx-auto mb-1"
              weight="duotone"
            />
            <p className="text-lg font-bold">{profile._count.orders}</p>
            <p className="text-xs text-muted-foreground">Orders</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <StarIcon
              className="w-5 h-5 text-primary mx-auto mb-1"
              weight="duotone"
            />
            <p className="text-lg font-bold">{profile._count.reviews}</p>
            <p className="text-xs text-muted-foreground">Reviews</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted/50">
            <StorefrontIcon
              className="w-5 h-5 text-primary mx-auto mb-1"
              weight="duotone"
            />
            <div className="flex items-center justify-center gap-1">
              <Badge
                variant="outline"
                className={`text-xs ${roleColors[profile.role]}`}
              >
                {profile.role}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Role</p>
          </div>
        </div>

        {/* Vendor store link */}
        {profile.vendor && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-3">
              {profile.vendor.logo?.url && (
                <img
                  src={profile.vendor.logo.url}
                  alt={profile.vendor.storeName}
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
              <div>
                <p className="text-sm font-medium">
                  {profile.vendor.storeName}
                </p>
                <Badge
                  variant="outline"
                  className={`text-xs mt-0.5 ${
                    profile.vendor.status === "APPROVED"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : profile.vendor.status === "PENDING"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {profile.vendor.status}
                </Badge>
              </div>
            </div>
            <Link to="/vendor/dashboard">
              <Button variant="outline" size="sm">
                Dashboard
              </Button>
            </Link>
          </div>
        )}

        {!profile.vendor && profile.role !== "ADMIN" && (
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
            <div>
              <p className="text-sm font-medium">Start selling on Rodtey</p>
              <p className="text-xs text-muted-foreground">
                Create your store and reach thousands of buyers
              </p>
            </div>
            <Link to="/vendor/create">
              <Button size="sm">Create store</Button>
            </Link>
          </div>
        )}
      </div>

      {/* ─── Profile form ────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-primary" weight="duotone" />
          <h2 className="font-semibold">Personal information</h2>
        </div>
        <ProfileForm user={profile} />
      </div>

      {/* ─── Password form ───────────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <LockKeyIcon className="w-4 h-4 text-primary" weight="duotone" />
          <h2 className="font-semibold">Change password</h2>
        </div>
        <PasswordForm />
      </div>

      {/* ─── Danger zone ─────────────────────────────── */}
      <div className="rounded-xl border border-destructive/30 bg-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <WarningCircleIcon
            className="w-4 h-4 text-destructive"
            weight="duotone"
          />
          <h2 className="font-semibold text-destructive">Danger zone</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Permanently delete your account and all associated data. This action
          cannot be undone.
        </p>

        <Dialog>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm" className="gap-2">
              <TrashIcon className="w-4 h-4" />
              Delete account
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete your account?</DialogTitle>
              <DialogDescription>
                This will permanently delete your account, orders, and all
                associated data. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={handleSubmit((data) => deleteAccount(data.password))}
              className="space-y-4"
            >
              <Field data-invalid={!!errors.password}>
                <FieldLabel htmlFor="deletePassword">
                  Enter your password to confirm
                </FieldLabel>
                <Input
                  id="deletePassword"
                  type="password"
                  placeholder="Your password"
                  aria-invalid={!!errors.password}
                  {...register("password")}
                />
                <FieldError errors={[errors.password]} />
              </Field>
              <DialogFooter>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="destructive"
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Delete my account"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
