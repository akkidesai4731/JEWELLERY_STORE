import React, { useEffect, useMemo, useState } from "react";
import {
  Package,
  Tags,
  IndianRupee,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Clock,
  RefreshCw,
  Boxes,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import api from "../api/axios.js";

// Extract arrays from common API response formats
function extractList(response, possibleKeys) {
  const body = response?.data;

  if (Array.isArray(body)) return body;

  for (const key of possibleKeys) {
    if (Array.isArray(body?.[key])) return body[key];
    if (Array.isArray(body?.data?.[key])) return body.data[key];
  }

  if (Array.isArray(body?.data)) return body.data;

  return [];
}

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const getProductImage = (product) =>
  product.thumbnail ||
  product.images?.[0] ||
  "https://placehold.co/100x100?text=Jewellery";

const getCategoryName = (product) => {
  if (!product.category) return "Uncategorized";

  if (typeof product.category === "string") {
    return product.category;
  }

  return product.category.name || product.category.title || "Uncategorized";
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconBg,
  iconColor,
}) {
  return (
    <div className="rounded-xl border border-[#eee8e1] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
        >
          <Icon size={24} className={iconColor} />
        </div>

        <div className="min-w-0">
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="mt-1 text-xl font-bold text-[#29231e]">{value}</h3>
          <p className="mt-1 text-xs text-gray-500">{description}</p>
        </div>
      </div>
    </div>
  );
}

function StockOverview({ products }) {
  const categoryStock = useMemo(() => {
    const grouped = {};

    products.forEach((product) => {
      const category = getCategoryName(product);
      grouped[category] =
        (grouped[category] || 0) + (Number(product.stock) || 0);
    });

    return Object.entries(grouped)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [products]);

  const maximum = Math.max(...categoryStock.map((item) => item[1]), 1);

  return (
    <div className="h-full rounded-xl border border-[#eee8e1] bg-white p-5 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-[#302820]">Stock Overview</h2>
        <p className="mt-1 text-xs text-gray-500">
          Available inventory by category
        </p>
      </div>

      {categoryStock.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          No product data available.
        </p>
      ) : (
        <div className="space-y-5">
          {categoryStock.map(([category, stock]) => (
            <div key={category}>
              <div className="mb-2 flex justify-between gap-3 text-sm">
                <span className="truncate font-medium text-gray-700">
                  {category}
                </span>
                <span className="font-semibold text-gray-600">
                  {stock} units
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-[#b77b35]"
                  style={{
                    width: `${(stock / maximum) * 100}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RecentProducts({ products }) {
  const recentProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 5);
  }, [products]);

  return (
    <div className="h-full rounded-xl border border-[#eee8e1] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#302820]">
            Recently Added Products
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Latest jewellery added to your store
          </p>
        </div>

        <NavLink
          to="/products"
          className="flex shrink-0 items-center gap-1 text-xs font-medium text-gray-600 hover:text-amber-700"
        >
          View All <ArrowRight size={14} />
        </NavLink>
      </div>

      {recentProducts.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          No products available.
        </p>
      ) : (
        <div className="space-y-4">
          {recentProducts.map((product) => (
            <div key={product._id} className="flex items-center gap-3">
              <img
                src={getProductImage(product)}
                alt={product.name}
                className="h-12 w-12 rounded-lg border border-gray-100 object-cover"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-800">
                  {product.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {getCategoryName(product)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm font-semibold text-amber-700">
                  {formatCurrency(product.price)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Stock: {Number(product.stock) || 0}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LowStockAlert({ products }) {
  const lowStockProducts = products
    .filter((product) => Number(product.stock) <= 5)
    .sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0))
    .slice(0, 5);

  return (
    <div className="h-full rounded-xl border border-[#eee8e1] bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#302820]">
            Low Stock Alert
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Products with 5 or fewer units
          </p>
        </div>

        <NavLink
          to="/products"
          className="flex shrink-0 items-center gap-1 text-xs text-gray-600 hover:text-amber-700"
        >
          View All <ArrowRight size={14} />
        </NavLink>
      </div>

      {lowStockProducts.length === 0 ? (
        <div className="py-8 text-center">
          <Package className="mx-auto mb-2 text-green-600" size={28} />
          <p className="text-sm font-medium text-green-700">
            All products have sufficient stock.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {lowStockProducts.map((product) => (
            <div key={product._id} className="flex items-center gap-3">
              <img
                src={getProductImage(product)}
                alt={product.name}
                className="h-12 w-12 rounded-lg object-cover"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-gray-800">
                  {product.name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {getCategoryName(product)}
                </p>
              </div>

              <span className="flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2 py-1 text-xs font-semibold text-red-600">
                <AlertTriangle size={12} />
                {Number(product.stock) || 0} left
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, categoryResponse] = await Promise.all([
        api.get("/products?limit=100"),
        api.get("/categories"),
      ]);

      const productList = extractList(productResponse, ["products", "items"]);

      const categoryList = extractList(categoryResponse, [
        "categories",
        "items",
      ]);

      setProducts(productList);
      setCategories(categoryList);
    } catch (err) {
      console.error("Dashboard API error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please check your backend connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const statistics = useMemo(() => {
    const totalProducts = products.length;

    const totalStock = products.reduce(
      (total, product) => total + (Number(product.stock) || 0),
      0,
    );

    const inventoryValue = products.reduce(
      (total, product) =>
        total + (Number(product.price) || 0) * (Number(product.stock) || 0),
      0,
    );

    const lowStockCount = products.filter(
      (product) => Number(product.stock) <= 5,
    ).length;

    const featuredCount = products.filter(
      (product) => product.isFeatured === true,
    ).length;

    return {
      totalProducts,
      totalStock,
      inventoryValue,
      lowStockCount,
      featuredCount,
      totalCategories: categories.length,
    };
  }, [products, categories]);

  const stats = [
    {
      title: "Total Products",
      value: statistics.totalProducts.toLocaleString("en-IN"),
      description: "Products in your catalogue",
      icon: Package,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
    },
    {
      title: "Total Categories",
      value: statistics.totalCategories.toLocaleString("en-IN"),
      description: "Available jewellery categories",
      icon: Tags,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Inventory Value",
      value: formatCurrency(statistics.inventoryValue),
      description: "Product price × available stock",
      icon: IndianRupee,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Low Stock Products",
      value: statistics.lowStockCount.toLocaleString("en-IN"),
      description: "Products with 5 or fewer units",
      icon: AlertTriangle,
      iconBg: "bg-red-50",
      iconColor: "text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f7f4f0] text-gray-800">
      <main className="p-4 sm:p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#29231e]">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Welcome back! Here's what's happening with your jewellery store.
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-[#e8dfd4] bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>
            <button
              onClick={fetchDashboardData}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-[#eee8e1] bg-white p-12 text-center">
            <RefreshCw
              className="mx-auto mb-3 animate-spin text-amber-700"
              size={30}
            />
            <p className="text-sm text-gray-500">Loading your store data...</p>
          </div>
        ) : (
          <>
            {/* Dynamic statistics */}
            <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item) => (
                <StatCard key={item.title} {...item} />
              ))}
            </section>

            {/* Inventory overview */}
            <section className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-5">
              <div className="xl:col-span-3">
                <StockOverview products={products} />
              </div>

              <div className="xl:col-span-2">
                <div className="h-full rounded-xl border border-[#eee8e1] bg-white p-5 shadow-sm">
                  <h2 className="text-lg font-semibold text-[#302820]">
                    Inventory Summary
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Current stock position
                  </p>

                  <div className="mt-6 space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Boxes className="text-amber-600" size={21} />
                        <span className="text-sm text-gray-600">
                          Total Stock Units
                        </span>
                      </div>
                      <span className="font-bold text-gray-800">
                        {statistics.totalStock.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="text-emerald-600" size={21} />
                        <span className="text-sm text-gray-600">
                          Featured Products
                        </span>
                      </div>
                      <span className="font-bold text-gray-800">
                        {statistics.featuredCount}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Clock className="text-blue-600" size={21} />
                        <span className="text-sm text-gray-600">
                          Products Listed
                        </span>
                      </div>
                      <span className="font-bold text-gray-800">
                        {statistics.totalProducts}
                      </span>
                    </div>
                  </div>

                  <NavLink
                    to="/products"
                    className="mt-7 flex items-center justify-center gap-2 rounded-lg bg-[#29231e] px-4 py-3 text-sm font-medium text-white hover:bg-[#493b30]"
                  >
                    Manage Products <ArrowRight size={15} />
                  </NavLink>
                </div>
              </div>
            </section>

            {/* Recent products and low stock */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <RecentProducts products={products} />
              <LowStockAlert products={products} />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
