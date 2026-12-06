import { useEffect, useMemo, useState, useCallback } from "react";

import {
  ChevronDown,
  SlidersHorizontal,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useParams } from "react-router-dom";

import ProductCard from "../components/product/ProductCard";

import api from "../components/services/api";

import {
  getProductsFromResponse,
  normalizeProduct,
} from "../utils/productUtils";

export default function Collection() {
  const { category } = useParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sort, setSort] = useState("popular");

  const [selectedCategories, setSelectedCategories] = useState(
    category ? [decodeURIComponent(category).toLowerCase()] : [],
  );

  const [maxPrice, setMaxPrice] = useState(250000);

  // ==========================================
  // SYNCHRONIZE CATEGORY WITH URL
  // ==========================================

  useEffect(() => {
    setSelectedCategories(
      category ? [decodeURIComponent(category).toLowerCase()] : [],
    );
  }, [category]);

  // ==========================================
  // FETCH PRODUCTS FROM BACKEND / MONGODB
  // ==========================================

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products", {
        params: {
          limit: 50,
          sort: "newest",
        },
      });

      console.log("D'Tarang Products API Response:", response.data);

      const productList = getProductsFromResponse(response)
        .map(normalizeProduct)
        .filter(
          (product) =>
            product &&
            product.id &&
            product.name &&
            Number(product.price) >= 0 &&
            product.isActive !== false,
        );

      console.log("Normalized Products:", productList);

      setProducts(productList);
    } catch (err) {
      console.error("Collection products error:", err);

      console.error("Backend error response:", err.response?.data);

      setProducts([]);

      if (err.response) {
        setError(
          err.response.data?.message ||
            `Server error: ${err.response.status}. Please try again.`,
        );
      } else if (err.request) {
        setError(
          "Unable to connect to the jewellery store server. Please check your connection.",
        );
      } else {
        setError(err.message || "Unable to load products. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================
  // LOAD PRODUCTS
  // ==========================================

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ==========================================
  // DYNAMIC CATEGORIES
  // ==========================================

  const categories = useMemo(() => {
    const defaultCategories = [
      "Necklaces",
      "Earrings",
      "Rings",
      "Bracelets",
      "Bangles",
      "Mangalsutra",
    ];

    const databaseCategories = products
      .map((product) => product.category)
      .filter(Boolean);

    return [...new Set([...defaultCategories, ...databaseCategories])].sort(
      (a, b) => a.localeCompare(b),
    );
  }, [products]);

  // ==========================================
  // FILTER AND SORT PRODUCTS
  // ==========================================

  const visibleProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(product.category?.toLowerCase());

      const matchesPrice = Number(product.price) <= maxPrice;

      return matchesCategory && matchesPrice;
    });

    if (sort === "popular") {
      result = [...result].sort(
        (a, b) => Number(b.featured) - Number(a.featured),
      );
    }

    if (sort === "low") {
      result = [...result].sort((a, b) => Number(a.price) - Number(b.price));
    }

    if (sort === "high") {
      result = [...result].sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [products, selectedCategories, maxPrice, sort]);

  // ==========================================
  // TOGGLE CATEGORY
  // ==========================================

  const toggleCategory = (name) => {
    const value = name.toLowerCase();

    setSelectedCategories((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const clearFilters = () => {
    setSelectedCategories([]);
    setMaxPrice(250000);
    setSort("popular");
  };

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="collection-page">
      {/* COLLECTION BANNER */}

      <div className="collection-banner">
        <div className="container">
          <p className="eyebrow">D'TARANG EDIT</p>

          <h1>
            {category
              ? decodeURIComponent(category)
                  .replace(/-/g, " ")
                  .replace(/\b\w/g, (char) => char.toUpperCase())
              : "Our Collection"}
          </h1>

          <p>Find the piece that feels like you.</p>
        </div>
      </div>

      <div className="container collection-layout">
        {/* FILTER SIDEBAR */}

        <aside className="filters">
          <div className="filter-heading">
            <h3>Filter By</h3>
            <SlidersHorizontal size={17} />
          </div>

          {/* CATEGORY FILTER */}

          <div className="filter-group">
            <h4>Category</h4>

            {categories.map((name) => (
              <label key={name}>
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(name.toLowerCase())}
                  onChange={() => toggleCategory(name)}
                />

                {name}
              </label>
            ))}
          </div>

          {/* PRICE FILTER */}

          <div className="filter-group">
            <h4>Price Range</h4>

            <input
              className="price-range"
              type="range"
              min="0"
              max="250000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />

            <div className="range-labels">
              <span>₹0</span>

              <span>₹{maxPrice.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {/* CLEAR FILTERS */}

          <button
            type="button"
            className="clear-filters"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </aside>

        {/* PRODUCT RESULTS */}

        <section className="collection-results">
          {/* TOOLBAR */}

          <div className="results-toolbar">
            <p>
              Showing <strong>{visibleProducts.length}</strong> pieces
            </p>

            <label className="sort-control">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="popular">Featured</option>

                <option value="low">Price: Low to High</option>

                <option value="high">Price: High to Low</option>
              </select>
              <ChevronDown size={14} />
            </label>
          </div>

          {/* LOADING */}

          {loading && (
            <div className="empty-state">
              <LoaderCircle className="animate-spin mx-auto mb-3" size={30} />

              <p>Loading jewellery collection...</p>
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="empty-state">
              <h3>Unable to load collection</h3>

              <p>{error}</p>

              <button
                type="button"
                className="button button-dark mt-5"
                onClick={fetchProducts}
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            </div>
          )}

          {/* PRODUCTS */}

          {!loading && !error && visibleProducts.length > 0 && (
            <div className="product-grid collection-grid">
              {visibleProducts.map((product) => (
                <ProductCard product={product} key={product.id} />
              ))}
            </div>
          )}

          {/* EMPTY STATE */}

          {!loading && !error && visibleProducts.length === 0 && (
            <div className="empty-state">
              <h3>No pieces found</h3>

              <p>Try changing your filters to explore more jewellery.</p>

              <button
                type="button"
                className="button button-dark mt-5"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
