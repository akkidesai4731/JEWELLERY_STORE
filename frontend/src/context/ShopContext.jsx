import { createContext, useContext, useEffect, useState } from "react";

import { useAuth } from "./AuthContext";
import api from "../components/services/api";

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const { isAuthenticated } = useAuth();

  // CART
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dtarang_cart")) || [];
    } catch {
      return [];
    }
  });

  // WISHLIST
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // SAVE CART
  useEffect(() => {
    localStorage.setItem("dtarang_cart", JSON.stringify(cart));
  }, [cart]);

  // LOAD WISHLIST FROM MONGODB
  useEffect(() => {
    let active = true;

    const fetchWishlist = async () => {
      if (!isAuthenticated) {
        setWishlist([]);
        setWishlistLoading(false);
        return;
      }

      try {
        setWishlistLoading(true);

        const { data } = await api.get("/wishlist");

        if (active) {
          setWishlist(data.wishlist || []);
        }
      } catch (error) {
        console.error(
          "Wishlist loading error:",
          error.response?.data || error.message,
        );

        if (active) {
          setWishlist([]);
        }
      } finally {
        if (active) {
          setWishlistLoading(false);
        }
      }
    };

    fetchWishlist();

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // ADD TO CART
  const addToCart = (product, quantity = 1) => {
    const productId = product._id || product.id;

    setCart((current) => {
      const found = current.find((item) => (item._id || item.id) === productId);

      if (found) {
        return current.map((item) =>
          (item._id || item.id) === productId
            ? {
                ...item,
                quantity: item.quantity + quantity,
              }
            : item,
        );
      }

      return [
        ...current,
        {
          ...product,
          quantity,
        },
      ];
    });
  };

  // UPDATE CART QUANTITY
  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;

    setCart((current) =>
      current.map((item) =>
        (item._id || item.id) === productId ? { ...item, quantity } : item,
      ),
    );
  };

  // REMOVE FROM CART
  const removeFromCart = (productId) => {
    setCart((current) =>
      current.filter((item) => (item._id || item.id) !== productId),
    );
  };

  // CLEAR CART
  const clearCart = () => {
    setCart([]);
  };

  // ADD / REMOVE WISHLIST
  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      window.alert("Please login to add products to your wishlist.");
      return false;
    }

    const productId = String(product._id || product.id || "");

    if (!productId) {
      window.alert("Unable to identify this product.");
      return false;
    }

    const alreadyAdded = wishlist.some(
      (item) => String(item._id || item.id) === productId,
    );

    try {
      let response;

      if (alreadyAdded) {
        response = await api.delete(`/wishlist/${productId}`);
      } else {
        response = await api.post("/wishlist", {
          productId,
        });
      }

      setWishlist(response.data.wishlist || []);

      return true;
    } catch (error) {
      console.error(
        "Wishlist update error:",
        error.response?.data || error.message,
      );

      window.alert(
        error.response?.data?.message ||
          "Unable to update wishlist. Please try again.",
      );

      return false;
    }
  };

  // CART COUNT
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // CART TOTAL
  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0,
  );

  const value = {
    cart,
    wishlist,
    wishlistLoading,
    cartCount,
    cartTotal,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error("useShop must be used inside ShopProvider");
  }

  return context;
};
