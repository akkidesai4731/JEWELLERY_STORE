import { useCallback, useEffect, useState } from "react";
import { Search, Plus, Trash2, Pencil, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

import api from "../api/axios.js";
import { categories } from "../config/Categoryfield.js";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      const firstResponse = await api.get("/products", {
        params: { page: 1, limit: 50 },
      });

      const firstData = firstResponse.data;
      const allProducts = Array.isArray(firstData)
        ? firstData
        : firstData.products || firstData.data?.products || [];

      const pages = firstData.pagination?.pages || 1;

      if (pages > 1) {
        const remainingRequests = [];

        for (let page = 2; page <= pages; page += 1) {
          remainingRequests.push(
            api.get("/products", {
              params: { page, limit: 50 },
            }),
          );
        }

        const remainingResponses = await Promise.all(remainingRequests);

        remainingResponses.forEach((response) => {
          const data = response.data;
          const pageProducts = Array.isArray(data)
            ? data
            : data.products || data.data?.products || [];

          allProducts.push(...pageProducts);
        });
      }

      setProducts(allProducts);
    } catch (error) {
      console.error("LOAD PRODUCTS ERROR:", error);
      setMessage(error.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProducts();
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this product from the active catalogue?",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/products/${id}`);
      setMessage("Product removed successfully.");
      await loadProducts();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete product.");
    }
  };

  const filteredProducts = products.filter((product) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      product.name?.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query);

    const matchesCategory = category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your jewellery catalogue.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="secondary-button"
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>

          <Link to="/add-product" className="primary-button">
            <Plus size={18} /> Add Product
          </Link>
        </div>
      </div>

      {message && <p className="info-message">{message}</p>}

      <div className="content-card">
        <div className="filter-row">
          <div className="search-box">
            <Search size={18} />
            <input
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <p className="mb-4 text-sm text-gray-500">
          Showing {filteredProducts.length} of {products.length} products
        </p>

        {loading ? (
          <p>Loading products...</p>
        ) : message && products.length === 0 ? (
          <p>No products could be loaded. Please refresh.</p>
        ) : filteredProducts.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Purity</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="product-cell">
                        {product.thumbnail ? (
                          <img src={product.thumbnail} alt={product.name} />
                        ) : (
                          <div className="product-placeholder">D</div>
                        )}

                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.category}</td>
                    <td>{product.purity || "-"}</td>
                    <td>{formatPrice(product.price)}</td>
                    <td>{product.stock ?? 0}</td>

                    <td>
                      <span
                        className={`status ${
                          product.isActive === false ? "inactive" : "active"
                        }`}
                      >
                        {product.isActive === false ? "Inactive" : "Active"}
                      </span>
                    </td>

                    <td>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/add-product?edit=${product._id}`}
                          className="edit-button"
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={18} />
                        </Link>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(product._id)}
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
