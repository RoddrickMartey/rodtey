import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store";

export default function VendorRoute() {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "VENDOR" && user?.role !== "ADMIN") {
    return <Navigate to="/vendor/create" replace />;
  }

  return <Outlet />;
}
