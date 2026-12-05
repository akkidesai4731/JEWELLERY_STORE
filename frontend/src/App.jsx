import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Collection from "./pages/Collection";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import ProductDetails from "./pages/ProductDetails";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import MyOrders from "./pages/MyOrders";
import Wishlist from "./pages/Wishlist";

export default function App() {
  const location = useLocation();

  // Hide website header and footer on authentication pages
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  // Scroll to Offers section when navigating to /#offers
  useEffect(() => {
    if (location.hash === "#offers") {
      const scrollToOffers = () => {
        const offersSection = document.getElementById("offers");

        if (offersSection) {
          offersSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      };

      requestAnimationFrame(() => {
        requestAnimationFrame(scrollToOffers);
      });
    }
  }, [location.pathname, location.hash]);

  return (
    <>
      {!isAuthPage && <Header />}

      <main>
        <Routes>
          {/* Home */}
          <Route path="/" element={<Home />} />

          {/* Collections */}
          <Route path="/collections" element={<Collection />} />
          <Route path="/collections/:category" element={<Collection />} />

          {/* About */}
          <Route path="/about" element={<About />} />

          {/* Product Details */}
          <Route path="/product/:id" element={<ProductDetails />} />

          {/* Customer Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Customer Account - Protected */}
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />

          {/* Shopping Cart */}
          <Route path="/cart" element={<Cart />} />

          {/* Customer Wishlist */}
          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            }
          />

          {/* Checkout - Protected */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />

          {/* My Orders - Protected */}
          <Route
            path="/my-orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          {/* Order Success - Protected */}
          <Route
            path="/order-success"
            element={
              <ProtectedRoute>
                <OrderSuccess />
              </ProtectedRoute>
            }
          />

          {/* 404 Page */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {!isAuthPage && <Footer />}
    </>
  );
}
