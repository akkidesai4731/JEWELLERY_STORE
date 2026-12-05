import { createContext, useContext, useMemo, useState } from "react";

import api from "../components/services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dtarang_customer_user"));
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // SAVE CUSTOMER SESSION
  const saveSession = (data) => {
    if (!data?.user || data.user.role !== "customer") {
      throw new Error("Please use the customer account.");
    }

    localStorage.setItem("dtarang_customer_token", data.token);

    localStorage.setItem("dtarang_customer_user", JSON.stringify(data.user));

    setUser(data.user);
  };

  // CUSTOMER LOGIN
  const login = async (email, password) => {
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      saveSession(data);

      return data.user;
    } finally {
      setLoading(false);
    }
  };

  // CUSTOMER REGISTER
  const register = async (formData) => {
    setLoading(true);

    try {
      const { data } = await api.post("/auth/register", formData);

      saveSession(data);

      return data.user;
    } finally {
      setLoading(false);
    }
  };

  // CUSTOMER LOGOUT
  const logout = () => {
    // Remove customer login details
    localStorage.removeItem("dtarang_customer_token");
    localStorage.removeItem("dtarang_customer_user");

    // Permanently clear the previous wishlist
    localStorage.removeItem("dtarang_wishlist");

    // Update authentication state
    setUser(null);
  };

  const isAuthenticated = Boolean(
    user && localStorage.getItem("dtarang_customer_token"),
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      login,
      register,
      logout,
    }),
    [user, loading, isAuthenticated],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
