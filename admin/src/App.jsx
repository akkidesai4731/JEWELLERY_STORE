import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

// ==========================================
// LAYOUT COMPONENTS
// ==========================================

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";

// ==========================================
// PAGES
// ==========================================

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import AddProduct from "./pages/AddProduct";
import Orders from "./pages/Orders";
import Customers from "./pages/Customers";
import OrderDetails from "./pages/OrderDetails";
import About from "./pages/About";

// ==========================================
// ADMIN LAYOUT
// ==========================================

function AdminLayout() {
  const location = useLocation();

  // Mobile sidebar state
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Close sidebar whenever the page changes
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  // Page titles
  const titles = {
    "/dashboard": "Dashboard",
    "/products": "Products",
    "/categories": "Categories",
    "/add-product": "Add Product",
    "/orders": "Orders",
    "/customers": "Customers",
    "/about": "About",
  };

  const title = location.pathname.startsWith("/orders/")
    ? "Order Details"
    : titles[location.pathname] || "D'Tarang Admin";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f7f4f0]">
      {/* ======================================
          RESPONSIVE SIDEBAR
      ====================================== */}

      <Sidebar
        isOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
      />

      {/* ======================================
          MAIN CONTENT
      ====================================== */}

      <main className="min-h-screen min-w-0 w-full pl-0 md:pl-60">
        {/* HEADER */}
        <Header title={title} onMenuClick={() => setMobileSidebarOpen(true)} />

        {/* PAGE CONTENT */}
        <div className="min-h-[calc(100vh-70px)] min-w-0 w-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ==================================
            ADMIN LOGIN
        ================================== */}

        <Route path="/login" element={<Login />} />

        {/* ==================================
            PROTECTED ADMIN ROUTES
        ================================== */}

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            {/* DEFAULT ROUTE */}
            <Route index element={<Navigate to="/dashboard" replace />} />

            {/* DASHBOARD */}
            <Route path="dashboard" element={<Dashboard />} />

            {/* PRODUCTS */}
            <Route path="products" element={<Products />} />

            {/* CATEGORIES */}
            <Route path="categories" element={<Categories />} />

            {/* ADD PRODUCT */}
            <Route path="add-product" element={<AddProduct />} />

            {/* ORDERS */}
            <Route path="orders" element={<Orders />} />

            {/* ORDER DETAILS */}
            <Route path="orders/:id" element={<OrderDetails />} />

            {/* CUSTOMERS */}
            <Route path="customers" element={<Customers />} />

            {/* ABOUT */}
            <Route path="about" element={<About />} />
          </Route>
        </Route>

        {/* ==================================
            INVALID ROUTES
        ================================== */}

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
