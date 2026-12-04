import { useEffect, useState } from "react";
import { Routes, Route, Outlet, useLocation, Navigate } from "react-router-dom";

import "./App.css";

// ==========================================
// PRELOADER
// ==========================================

import Preloader from "./components/preloader/Preloader";

// ==========================================
// ADMIN PANEL - Authentication and Pages
// ==========================================

import RequireAdmin from "./components/auth/RequireAdmin";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminInventory from "./pages/admin/AdminInventory";

// ==========================================
// SHARED LAYOUT COMPONENTS
// ==========================================

import AnnouncementBar from "./components/layout/AnnouncementBar";
import Navbar from "./components/layout/Navbar";
import InnerNavbar from "./components/layout/InnerNavbar";
import Footer from "./components/layout/Footer";

// ==========================================
// CUSTOMER STOREFRONT - Home Components
// ==========================================

import HeroSection from "./components/home/HeroSection";
import CategorySection from "./components/home/CategorySection";
import BrandStory from "./components/home/BrandStory";
import BestSellers from "./components/home/BestSellers";
import Testimonials from "./components/home/Testimonials";

// ==========================================
// CUSTOMER STOREFRONT - Pages
// ==========================================

import Products from "./pages/products/Products";
import ProductDetails from "./pages/product-details/ProductDetails";
import Cart from "./pages/cart/Cart";
import Account from "./pages/account/Account";
import Checkout from "./pages/checkout/Checkout";
import OrderConfirmation from "./pages/order-confirmation/OrderConfirmation";
import PaymentReturn from "./pages/payment-return/PaymentReturn";
import OurStory from "./pages/our-story/OurStory";
import Search from "./pages/search/Search";
import FindYourFit from "./pages/find-your-fit/FindYourFit";
import Profile from "./pages/profile/Profile";
import MyOrders from "./pages/my-orders/MyOrders";
import NotFound from "./pages/not-found/NotFound";

// ==========================================
// SHARED ROUTING UTILITIES
// ==========================================

// Scrolls to the requested section when a URL hash is present.
function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) return;

    const sectionId = decodeURIComponent(hash.slice(1));

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [pathname, hash]);

  return null;
}

// ==========================================
// CUSTOMER STOREFRONT - Layouts
// ==========================================

// Homepage layout and sections.
function HomePage() {
  return (
    <main className="home-page">
      <AnnouncementBar />

      <div className="hero-banner-wrapper">
        <Navbar />
        <HeroSection />
      </div>

      {/* Featured Collection */}
      <BestSellers />

      {/* Our Story */}
      <BrandStory />

      {/* Our Collections */}
      <CategorySection />

      <Testimonials />
      <Footer />
    </main>
  );
}

// Shared navigation layout for inner customer pages.
function StoreLayout() {
  return (
    <>
      <InnerNavbar />
      <Outlet />
    </>
  );
}

// ==========================================
// MAIN APPLICATION - PRELOADER
// ==========================================

function App() {
  const [isLoading, setIsLoading] = useState(true);

  // Controls the initial preloader duration.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 2500);

    return () => window.clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <Preloader />;
  }

  return (
    <>
      <ScrollToHash />

      {/* ================================== */}
      {/* ADMIN PANEL - Routes */}
      {/* ================================== */}

      <Routes>
        {/* Admin authentication */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Admin layout with sidebar and topbar (login required) */}
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="inventory" element={<AdminInventory />} />

            {/* Redirect unknown admin routes to dashboard */}
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>

        {/* ================================== */}
        {/* CUSTOMER STOREFRONT - Routes */}
        {/* ================================== */}

        {/* Customer homepage */}
        <Route path="/" element={<HomePage />} />

        {/* Shared layout for customer pages */}
        <Route element={<StoreLayout />}>
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />

          <Route path="/our-story" element={<OurStory />} />

          <Route path="/collections/:category" element={<Products />} />
          <Route path="/search" element={<Search />} />
          <Route path="/find-your-fit" element={<FindYourFit />} />

          <Route path="/profile" element={<Profile />} />
          <Route path="/account" element={<Account />} />
          <Route path="/my-orders" element={<MyOrders />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/payment/return" element={<PaymentReturn />} />

          {/* Custom 404 page for unknown customer routes */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
