import { useEffect, useState } from "react";

import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  Headphones,
} from "lucide-react";

import { Link } from "react-router-dom";

import { categories } from "../data/products";

import ProductCard from "../components/product/ProductCard";

import Offers from "../pages/Offers";

import api from "../components/services/api";

import {
  getProductsFromResponse,
  normalizeProduct,
} from "../utils/productUtils";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products");

        const productList = getProductsFromResponse(response)
          .map(normalizeProduct)
          .filter((product) => product.id && product.price > 0);

        setProducts(
          productList.sort(
            (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
          ),
        );
      } catch (err) {
        console.error("Home products error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load products. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="hero">
        <img
          className="hero-image"
          src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=2200&q=90"
          alt="Gold jewellery editorial"
        />

        <div className="hero-shade" />

        <div className="hero-content container">
          <p className="eyebrow light">THE ART OF FINE JEWELLERY</p>

          <h1>
            Timeless Elegance,
            <br />
            Forever Yours
          </h1>

          <p>
            Discover our exquisite collection of traditional
            <br className="desktop-break" /> and modern jewellery.
          </p>

          <Link to="/collections" className="button button-gold">
            Shop Now <ArrowRight size={16} />
          </Link>
        </div>

        <div className="hero-pagination">
          <span className="active-dot" />
          <span />
          <span />
        </div>
      </section>

      {/* Categories Section */}
      <section className="section container category-section">
        <div className="section-heading">
          <span />

          <div>
            <p className="eyebrow">CURATED FOR YOU</p>
            <h2>Shop By Category</h2>
          </div>

          <span />
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to={`/collections/${category.name.toLowerCase()}`}
              className="category-card"
              key={category.name}
            >
              <img src={category.image} alt={category.name} loading="lazy" />

              <span>{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Dynamic Products Section */}
      <section className="section container">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">OUR LATEST DESIGNS</p>
            <h2>New Arrivals</h2>
          </div>

          <Link className="text-link" to="/collections">
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading jewellery collection...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p>{error}</p>
          </div>
        ) : products.length > 0 ? (
          <div className="product-grid">
            {products.slice(0, 4).map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No products available</h3>
            <p>Our latest jewellery collection will appear here.</p>
          </div>
        )}
      </section>

      {/* Offers Section */}
      <Offers />

      {/* Customer Benefits Section */}
      <section className="trust-strip container">
        <div>
          <ShieldCheck />

          <span>
            <strong>Secure Payments</strong>
            <small>Safe checkout</small>
          </span>
        </div>

        <div>
          <Truck />

          <span>
            <strong>Free Shipping</strong>
            <small>Above ₹20,000</small>
          </span>
        </div>

        <div>
          <RefreshCw />

          <span>
            <strong>Easy Returns</strong>
            <small>15 days</small>
          </span>
        </div>

        <div>
          <Headphones />

          <span>
            <strong>Dedicated Support</strong>
            <small>Here to help</small>
          </span>
        </div>
      </section>
    </>
  );
}
