import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Gem } from "lucide-react";
import api from "../api/axios";
import { categories as defaultCategories } from "../config/Categoryfield";

export default function Categories() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await api.get("/categories");
        const data = response.data;

        const fetched = Array.isArray(data)
          ? data
          : data.categories || data.data?.categories || [];

        setItems(
          fetched.length
            ? fetched
            : defaultCategories.map((name) => ({ name })),
        );
      } catch {
        setItems(defaultCategories.map((name) => ({ name })));
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Categories</h1>
          <p>Explore your jewellery product categories.</p>
        </div>

        <Link to="/add-product" className="primary-button">
          <Plus size={18} /> Add Product
        </Link>
      </div>

      {loading ? (
        <p>Loading categories...</p>
      ) : (
        <div className="category-grid">
          {items.map((item) => {
            const name = typeof item === "string" ? item : item.name;

            return (
              <Link
                to={`/add-product?category=${encodeURIComponent(name)}`}
                className="category-card"
                key={name}
              >
                <div className="category-icon">
                  <Gem size={28} />
                </div>
                <h3>{name}</h3>
                <span>Add products in this category →</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
