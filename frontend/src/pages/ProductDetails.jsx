import { useEffect, useState } from "react";

import {
  Heart,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  Minus,
  Plus,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../components/services/api";

import { formatPrice } from "../data/products";

import { normalizeProduct, getProductId } from "../utils/productUtils";

import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";

import LoginPopup from "./LoginPopup";
import NotFound from "./NotFound";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();

  const { addToCart, wishlist, toggleWishlist } = useShop();

  // Product states
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Page states
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("description");

  // Login popup
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  // Fetch product from MongoDB using slug
  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);
        setActiveImage(0);
        setQuantity(1);

        const response = await api.get(`/products/${encodeURIComponent(id)}`);

        const productData = response.data?.product;

        if (!productData) {
          throw new Error("Product not found");
        }

        if (isMounted) {
          setProduct(normalizeProduct(productData));
        }
      } catch (err) {
        console.error("Product details error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load this product. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchProduct();
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Loading screen
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <LoaderCircle className="animate-spin text-[#aa8952]" size={38} />

        <p className="text-sm text-gray-500">Loading jewellery details...</p>
      </div>
    );
  }

  // Product not found
  if (!product) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-2xl font-serif mb-3">
          {error || "Product not found"}
        </h2>

        <p className="text-gray-500 mb-6">
          This jewellery piece may no longer be available.
        </p>

        <Link to="/collections" className="button button-dark inline-flex">
          Explore Collections
        </Link>
      </div>
    );
  }

  // Product images
  const productImages = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  const currentImage = productImages[activeImage] || "";

  // Wishlist status
  const saved = wishlist.some(
    (item) => getProductId(item) === getProductId(product),
  );

  // Product stock
  const stock = Number(product.stock || 0);

  // Add to cart
  const handleAdd = () => {
    if (!isAuthenticated) {
      setShowLoginPopup(true);
      return;
    }

    if (stock <= 0) {
      window.alert("This product is currently out of stock.");
      return;
    }

    addToCart(product, quantity);

    window.alert(`${product.name} added to your bag.`);
  };

  // Buy now
  const handleBuyNow = () => {
    if (!isAuthenticated) {
      setShowLoginPopup(true);
      return;
    }

    if (stock <= 0) {
      window.alert("This product is currently out of stock.");
      return;
    }

    addToCart(product, quantity);

    navigate("/checkout");
  };

  // Category-specific details
  const categoryDetails = product.categoryDetails || {};

  return (
    <>
      <div className="container product-detail-page">
        {/* Breadcrumbs */}
        <div className="breadcrumbs">
          <Link to="/">Home</Link>

          <ChevronRight size={14} />

          <Link to="/collections">Collections</Link>

          <ChevronRight size={14} />

          <span>{product.category}</span>

          <ChevronRight size={14} />

          <span>{product.name}</span>
        </div>

        {/* Product Details */}
        <div className="product-detail-grid">
          {/* Product Gallery */}
          <div className="gallery">
            {productImages.length > 0 && (
              <>
                <div className="thumbnail-list">
                  {productImages.map((image, index) => (
                    <button
                      type="button"
                      className={activeImage === index ? "active" : ""}
                      onClick={() => setActiveImage(index)}
                      key={`${image}-${index}`}
                    >
                      <img
                        src={image}
                        alt={`${product.name} view ${index + 1}`}
                      />
                    </button>
                  ))}
                </div>

                <div className="main-product-image">
                  <img src={currentImage} alt={product.name} />
                </div>
              </>
            )}

            {productImages.length === 0 && (
              <div className="flex items-center justify-center min-h-350px bg-[#f7f5f0] text-gray-500">
                Product image unavailable
              </div>
            )}
          </div>

          {/* Product Information */}
          <section className="product-summary">
            <p className="eyebrow">{product.category?.toUpperCase()}</p>

            <h1>{product.name}</h1>

            <div className="rating-line">
              <span>★★★★★</span>
              <small>Customer favourite</small>
            </div>

            {/* Price */}
            <div className="detail-price">
              <strong>{formatPrice(product.price)}</strong>

              {product.oldPrice > product.price && (
                <del>{formatPrice(product.oldPrice)}</del>
              )}

              {product.discount > 0 && <span>{product.discount}% OFF</span>}
            </div>

            <p className="tax-note">
              Inclusive of applicable taxes. Final price may vary with live
              metal rates.
            </p>

            {/* Description */}
            <p className="product-description">{product.description}</p>

            {/* Product Specifications */}
            <div className="spec-list">
              <div>
                <span>Metal</span>
                <strong>{product.metal || "Gold"}</strong>
              </div>

              <div>
                <span>Purity</span>
                <strong>{product.purity || "Not specified"}</strong>
              </div>

              <div>
                <span>Gross Weight</span>
                <strong>
                  {product.grossWeight != null
                    ? `${product.grossWeight} g`
                    : "Not specified"}
                </strong>
              </div>

              <div>
                <span>Net Weight</span>
                <strong>
                  {product.netWeight != null
                    ? `${product.netWeight} g`
                    : "Not specified"}
                </strong>
              </div>
            </div>

            {/* Category-specific details */}
            {Object.keys(categoryDetails).length > 0 && (
              <div className="spec-list">
                {Object.entries(categoryDetails).map(([key, value]) => {
                  if (
                    value === null ||
                    value === undefined ||
                    typeof value === "object"
                  ) {
                    return null;
                  }

                  return (
                    <div key={key}>
                      <span>{key.replace(/([A-Z])/g, " $1")}</span>

                      <strong>{String(value)}</strong>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Additional Highlights */}
            {product.highlights?.length > 0 && (
              <div className="mt-6">
                <h3 className="font-serif text-lg mb-3">Product Highlights</h3>

                <ul className="list-disc pl-5 space-y-2 text-sm text-gray-600">
                  {product.highlights.map((highlight, index) => (
                    <li key={index}>{highlight}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Additional Specifications */}
            {product.specifications?.length > 0 && (
              <div className="spec-list mt-5">
                {product.specifications.map((spec, index) => (
                  <div key={index}>
                    <span>{spec.label}</span>
                    <strong>{spec.value}</strong>
                  </div>
                ))}
              </div>
            )}

            {/* Stock Status */}
            <div className="mt-5">
              {stock > 0 ? (
                <p className="text-sm text-green-700">In Stock</p>
              ) : (
                <p className="text-sm text-red-600">Currently Out of Stock</p>
              )}
            </div>

            {/* Quantity */}
            <div className="quantity-row">
              <span>Quantity</span>

              <div className="quantity-control">
                <button
                  type="button"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  disabled={quantity >= stock}
                  onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Purchase Buttons */}
            <div className="purchase-actions">
              <button
                type="button"
                className="button button-outline"
                onClick={handleAdd}
                disabled={stock <= 0}
              >
                <ShoppingBag size={17} />
                Add to Bag
              </button>

              <button
                type="button"
                className="button button-dark"
                onClick={handleBuyNow}
                disabled={stock <= 0}
              >
                Buy Now
              </button>

              <button
                type="button"
                className={`detail-wishlist ${saved ? "is-saved" : ""}`}
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
              >
                <Heart fill={saved ? "currentColor" : "none"} />
              </button>
            </div>

            {/* Store Promises */}
            <div className="product-promises">
              <span>
                <ShieldCheck size={16} />
                Secure payment
              </span>

              <span>
                <Truck size={16} />
                Free shipping over ₹20,000
              </span>

              <span>
                <RotateCcw size={16} />
                15-day returns
              </span>
            </div>
          </section>
        </div>

        {/* Product Tabs */}
        <section className="product-tabs">
          <div className="tab-buttons">
            <button
              type="button"
              className={activeTab === "description" ? "active" : ""}
              onClick={() => setActiveTab("description")}
            >
              Description
            </button>

            <button
              type="button"
              className={activeTab === "details" ? "active" : ""}
              onClick={() => setActiveTab("details")}
            >
              Product Details
            </button>

            <button
              type="button"
              className={activeTab === "care" ? "active" : ""}
              onClick={() => setActiveTab("care")}
            >
              Jewellery Care
            </button>
          </div>

          {activeTab === "description" && <p>{product.description}</p>}

          {activeTab === "details" && (
            <div className="spec-list">
              <div>
                <span>Product</span>
                <strong>{product.name}</strong>
              </div>

              <div>
                <span>Category</span>
                <strong>{product.category}</strong>
              </div>

              <div>
                <span>Metal</span>
                <strong>{product.metal}</strong>
              </div>

              <div>
                <span>Purity</span>
                <strong>{product.purity}</strong>
              </div>

              <div>
                <span>Stock</span>
                <strong>{stock}</strong>
              </div>
            </div>
          )}

          {activeTab === "care" && (
            <p>
              Store jewellery separately in a soft pouch. Avoid direct contact
              with perfumes, chemicals and water. Clean gently with a soft, dry
              cloth.
            </p>
          )}
        </section>
      </div>

      {/* Login Popup */}
      <LoginPopup
        isOpen={showLoginPopup}
        onClose={() => setShowLoginPopup(false)}
      />
    </>
  );
}
