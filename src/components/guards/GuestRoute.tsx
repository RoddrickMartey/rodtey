import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/store";

export default function GuestRoute() {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <Navigate to="/" replace /> : <Outlet />;
}
