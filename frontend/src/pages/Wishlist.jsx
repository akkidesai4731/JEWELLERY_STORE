import { useState } from "react";
import {
  Heart,
  ShoppingBag,
  ArrowRight,
  Trash2,
  Eye,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router-dom";

import { useShop } from "../context/ShopContext";
import { formatPrice } from "../data/products";
import { getProductId, getProductSlug } from "../utils/productUtils";

export default function Wishlist() {
  const { wishlist, wishlistLoading, toggleWishlist, addToCart } = useShop();

  const [addingProduct, setAddingProduct] = useState("");

  const handleAddToBag = async (product) => {
    addToCart(product, 1);
    setAddingProduct(getProductId(product));

    setTimeout(() => {
      setAddingProduct("");
    }, 1200);
  };

  if (wishlistLoading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#faf8f3]">
        <div className="text-center">
          <Heart
            size={35}
            className="mx-auto mb-4 text-[#aa8952] animate-pulse"
          />
          <p className="text-sm tracking-widest text-[#8b7864] uppercase">
            Loading your favourites
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf8f3]">
      {/* PAGE BANNER */}
      <section className="relative overflow-hidden border-b border-[#e9dfd0]">
        <div className="absolute inset-0 bg-linear-to-r from-[#f5eee3] via-[#faf8f3] to-[#f5eee3]" />

        <div className="relative max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20 text-center">
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="h-px w-10 bg-[#aa8952]" />
            <span className="text-[10px] tracking-[0.35em] uppercase text-[#aa8952]">
              D'Tarang Fine Jewellery
            </span>
            <span className="h-px w-10 bg-[#aa8952]" />
          </div>

          <Heart
            size={30}
            strokeWidth={1.2}
            className="mx-auto mb-4 text-[#aa8952]"
          />

          <h1 className="font-serif text-4xl md:text-5xl text-[#382d25]">
            My Wishlist
          </h1>

          <p className="mt-4 text-sm md:text-base text-[#897d70]">
            A collection of pieces you love, saved for you.
          </p>

          {wishlist.length > 0 && (
            <div className="mt-6 inline-flex items-center gap-2 border border-[#d8c7ac] px-5 py-2 rounded-full">
              <Heart size={14} className="text-[#aa8952]" />
              <span className="text-xs tracking-wider text-[#49372b]">
                {wishlist.length} {wishlist.length === 1 ? "ITEM" : "ITEMS"}{" "}
                SAVED
              </span>
            </div>
          )}
        </div>
      </section>

      {/* WISHLIST CONTENT */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-12 md:py-16">
        {wishlist.length > 0 ? (
          <>
            {/* SECTION HEADING */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
              <div>
                <p className="text-[10px] tracking-[0.25em] uppercase text-[#aa8952] mb-2">
                  Your Favourite Selection
                </p>

                <h2 className="font-serif text-2xl md:text-3xl text-[#382d25]">
                  Saved Jewellery
                </h2>
              </div>

              <Link
                to="/collections"
                className="inline-flex items-center gap-2 text-xs tracking-wider uppercase text-[#8b6e45] hover:text-[#382d25] transition"
              >
                Continue Shopping
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* PRODUCT GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
              {wishlist.map((product) => {
                const productId = getProductId(product);
                const productSlug = getProductSlug(product);

                const image =
                  product.thumbnail ||
                  product.images?.[0] ||
                  product.image ||
                  "";

                const oldPrice = Number(
                  product.compareAtPrice || product.oldPrice || 0,
                );

                const price = Number(product.price || 0);

                return (
                  <article
                    key={productId}
                    className="group bg-white border border-[#eee6da] hover:border-[#d5bd96] transition-all duration-300 hover:shadow-[0_12px_35px_rgba(75,54,32,0.09)]"
                  >
                    {/* PRODUCT IMAGE */}
                    <div className="relative aspect-[4/5 overflow-hidden bg-[#f2eee7]">
                      <Link
                        to={`/product/${encodeURIComponent(productSlug)}`}
                        className="block w-full h-full"
                      >
                        {image ? (
                          <img
                            src={image}
                            alt={product.name}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-[#a99b88]">
                            <Sparkles size={35} strokeWidth={1} />
                            <span className="mt-3 text-xs">
                              Image unavailable
                            </span>
                          </div>
                        )}
                      </Link>

                      {/* SAVED LABEL */}
                      <span className="absolute top-4 left-4 bg-[#faf8f3]/95 text-[#8b6e45] text-[9px] tracking-[0.2em] uppercase px-3 py-2">
                        Saved Item
                      </span>

                      {/* REMOVE BUTTON */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        title="Remove from wishlist"
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-md text-[#9b705c] hover:bg-[#382d25] hover:text-white transition-all duration-300"
                      >
                        <Heart size={18} fill="currentColor" />
                      </button>

                      {/* VIEW PRODUCT OVERLAY */}
                      <Link
                        to={`/product/${encodeURIComponent(productSlug)}`}
                        className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-[#382d25]/95 text-white py-4 flex items-center justify-center gap-2 text-xs tracking-[0.15em] uppercase"
                      >
                        <Eye size={15} />
                        View Product
                      </Link>
                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="p-5">
                      <p className="text-[9px] tracking-[0.25em] uppercase text-[#aa8952] mb-2">
                        {product.category || "Fine Jewellery"}
                      </p>

                      <Link
                        to={`/product/${encodeURIComponent(productSlug)}`}
                        className="block font-serif text-lg leading-snug text-[#382d25] hover:text-[#aa8952] transition-colors min-h-52px"
                      >
                        {product.name}
                      </Link>

                      {/* PRICE */}
                      <div className="flex items-center gap-3 mt-3 mb-5 flex-wrap">
                        <span className="text-base font-semibold text-[#382d25]">
                          {formatPrice(price)}
                        </span>

                        {oldPrice > price && (
                          <del className="text-xs text-[#a69a8d]">
                            {formatPrice(oldPrice)}
                          </del>
                        )}
                      </div>

                      {/* ADD TO BAG */}
                      <button
                        type="button"
                        onClick={() => handleAddToBag(product)}
                        className="w-full flex items-center justify-center gap-2 bg-[#382d25] text-white py-3.5 px-3 text-[10px] tracking-[0.18em] uppercase hover:bg-[#aa8952] transition-colors duration-300"
                      >
                        <ShoppingBag size={15} />

                        {addingProduct === productId
                          ? "Added to Bag"
                          : "Add to Bag"}
                      </button>

                      {/* REMOVE LINK */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        className="w-full flex items-center justify-center gap-2 mt-3 py-2 text-[10px] uppercase tracking-wider text-[#998a79] hover:text-red-600 transition"
                      >
                        <Trash2 size={13} />
                        Remove from Wishlist
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          /* EMPTY WISHLIST */
          <div className="max-w-xl mx-auto text-center py-16 md:py-24">
            <div className="w-24 h-24 mx-auto rounded-full border border-[#dfd0b8] bg-[#f5eee3] flex items-center justify-center mb-8">
              <Heart size={39} strokeWidth={1} className="text-[#aa8952]" />
            </div>

            <p className="text-[10px] tracking-[0.3em] uppercase text-[#aa8952] mb-4">
              A Little Something Is Missing
            </p>

            <h2 className="font-serif text-3xl md:text-4xl text-[#382d25]">
              Your wishlist is waiting
            </h2>

            <p className="text-sm leading-7 text-[#897d70] mt-5 mb-9">
              Explore our carefully curated jewellery collection. Save the
              designs you love and revisit them whenever you wish.
            </p>

            <Link
              to="/collections"
              className="inline-flex items-center justify-center gap-3 bg-[#382d25] text-white px-9 py-4 text-xs tracking-[0.18em] uppercase hover:bg-[#aa8952] transition"
            >
              Explore Collection
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>

      {/* BOTTOM BRAND MESSAGE */}
      {wishlist.length > 0 && (
        <section className="border-t border-[#e9dfd0] bg-[#f3ede3] py-10 px-5">
          <div className="max-w-3xl mx-auto text-center">
            <Sparkles size={20} className="mx-auto text-[#aa8952] mb-3" />

            <h3 className="font-serif text-xl text-[#382d25]">
              Jewellery That Celebrates Your Story
            </h3>

            <p className="text-xs text-[#897d70] mt-2">
              Discover timeless designs, crafted for the moments you treasure.
            </p>
          </div>
        </section>
      )}
    </main>
  );
}
