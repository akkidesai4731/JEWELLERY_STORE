import { Heart, ArrowUpRight } from "lucide-react";

import { Link } from "react-router-dom";

import { formatPrice } from "../../data/products";

import { useShop } from "../../context/ShopContext";

import { getProductId, getProductSlug } from "../../utils/productUtils";

export default function ProductCard({ product }) {
  const { wishlist, toggleWishlist } = useShop();

  // MongoDB product ID
  const productId = getProductId(product);

  // Backend product slug
  const productSlug = getProductSlug(product);

  // Wishlist status
  const saved = wishlist.some((item) => getProductId(item) === productId);

  // Product image
  const image = product.image || product.thumbnail || product.images?.[0] || "";

  return (
    <article className="product-card">
      {/* Product Image */}
      <div className="product-image-wrap">
        <Link to={`/product/${encodeURIComponent(productSlug)}`}>
          {image ? (
            <img src={image} alt={product.name} loading="lazy" />
          ) : (
            <div className="product-image-placeholder">Image unavailable</div>
          )}
        </Link>

        {/* Discount */}
        {product.discount > 0 && (
          <span className="discount-tag">{product.discount}% OFF</span>
        )}

        {/* Wishlist */}
        <button
          type="button"
          className={`wishlist-button ${saved ? "is-saved" : ""}`}
          onClick={() => toggleWishlist(product)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={17} fill={saved ? "currentColor" : "none"} />
        </button>

        {/* View Details */}
        <Link
          to={`/product/${encodeURIComponent(productSlug)}`}
          className="quick-view"
        >
          View details
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Product Information */}
      <div className="product-info">
        <Link
          to={`/product/${encodeURIComponent(productSlug)}`}
          className="product-name"
        >
          {product.name}
        </Link>

        {/* Price */}
        <div className="price-line">
          <strong>{formatPrice(product.price)}</strong>

          {product.oldPrice > product.price && (
            <del>{formatPrice(product.oldPrice)}</del>
          )}
        </div>
      </div>
    </article>
  );
}
