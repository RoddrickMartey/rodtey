import { Routes, Route } from "react-router-dom";

// layouts
import MainLayout from "@/layouts/MainLayout";
import AuthLayout from "@/layouts/AuthLayout";
import VendorLayout from "@/layouts/VendorLayout";

// guards
import ProtectedRoute from "@/components/guards/ProtectedRoute";
import VendorRoute from "@/components/guards/VendorRoute";
import GuestRoute from "@/components/guards/GuestRoute";

// pages — public
import HomePage from "@/pages/HomePage";
import ProductsPage from "@/pages/ProductsPage";
import ProductDetailPage from "@/pages/ProductDetailPage";
import VendorStorePage from "@/pages/VendorStorePage";
import VendorsPage from "@/pages/VendorsPage";
import CategoriesPage from "@/pages/CategoriesPage";

// pages — auth
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";

// pages — protected
import ProfilePage from "@/pages/ProfilePage";
import OrdersPage from "@/pages/OrdersPage";
import OrderDetailPage from "@/pages/OrderDetailPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import PaymentConfirmPage from "@/pages/PaymentConfirmPage";
import MessagesPage from "@/pages/MessagesPage";

// pages — vendor
import VendorDashboardPage from "@/pages/vendor/VendorDashboardPage";
import VendorProductsPage from "@/pages/vendor/VendorProductsPage";
import VendorOrdersPage from "@/pages/vendor/VendorOrdersPage";
import VendorPayoutsPage from "@/pages/vendor/VendorPayoutsPage";
import VendorSettingsPage from "@/pages/vendor/VendorSettingsPage";
import CreateStorePage from "@/pages/vendor/CreateStorePage";
import VendorProductImagesPage from "./pages/vendor/VendorProductImagesPage";
import NotFoundPage from "./pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      {/* ─── Auth routes ─────────────────────────── */}
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      {/* ─── Main routes ─────────────────────────── */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/vendors" element={<VendorsPage />} />
        <Route path="/vendors/:id" element={<VendorStorePage />} />
        <Route path="/categories" element={<CategoriesPage />} />

        {/* protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/payment/confirm" element={<PaymentConfirmPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/messages/:userId" element={<MessagesPage />} />
        </Route>
      </Route>

      {/* ─── Vendor routes ───────────────────────── */}
      <Route element={<VendorRoute />}>
        <Route element={<VendorLayout />}>
          <Route path="/vendor/dashboard" element={<VendorDashboardPage />} />
          <Route path="/vendor/products" element={<VendorProductsPage />} />
          <Route path="/vendor/orders" element={<VendorOrdersPage />} />
          <Route path="/vendor/payouts" element={<VendorPayoutsPage />} />
          <Route path="/vendor/settings" element={<VendorSettingsPage />} />
          <Route
            path="/vendor/products/:slug/images"
            element={<VendorProductImagesPage />}
          />
        </Route>
      </Route>

      {/* create store — protected but not vendor yet */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/vendor/create" element={<CreateStorePage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
