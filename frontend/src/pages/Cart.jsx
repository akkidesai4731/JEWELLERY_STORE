import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext";

const formatPrice = (price) => `₹${Number(price || 0).toLocaleString("en-IN")}`;

export default function Cart() {
  const { cart, cartTotal, updateQuantity, removeFromCart } = useShop();

  if (!cart.length) {
    return (
      <section className="container py-24 text-center min-h-[65vh]">
        <ShoppingBag size={50} className="mx-auto text-[#aa8952] mb-5" />

        <h1 className="font-serif text-3xl text-[#49372b]">
          Your Shopping Bag is Empty
        </h1>

        <p className="text-gray-500 mt-3">
          Discover something beautiful from our collection.
        </p>

        <Link
          to="/collections"
          className="inline-block mt-7 bg-[#49372b] text-white px-8 py-3 text-sm uppercase tracking-widest"
        >
          Explore Collection
        </Link>
      </section>
    );
  }

  return (
    <section className="container py-14 min-h-[70vh]">
      <div className="mb-10">
        <p className="text-[#aa8952] uppercase tracking-[0.25em] text-xs">
          Your Selection
        </p>

        <h1 className="font-serif text-4xl text-[#49372b] mt-2">
          Shopping Bag
        </h1>

        <p className="text-gray-500 text-sm mt-2">
          {cart.length} different product(s) in your bag.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-10">
        <div className="space-y-5">
          {cart.map((item) => {
            const id = item._id || item.id;

            const image =
              item.thumbnail || item.image || item.images?.[0] || "";

            return (
              <div
                key={id}
                className="flex gap-5 border-b border-[#e9dfd0] pb-6"
              >
                <img
                  src={image}
                  alt={item.name}
                  className="w-28 h-32 object-cover bg-[#f7f3ed]"
                />

                <div className="flex-1">
                  <h3 className="font-serif text-xl text-[#49372b]">
                    {item.name}
                  </h3>

                  <p className="text-[#aa8952] mt-2 font-medium">
                    {formatPrice(item.price)}
                  </p>

                  <div className="flex items-center justify-between mt-5">
                    <div className="flex items-center border border-[#ded3c3]">
                      <button
                        onClick={() => updateQuantity(id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-2 disabled:opacity-30"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="px-3 text-sm">{item.quantity}</span>

                      <button
                        onClick={() => updateQuantity(id, item.quantity + 1)}
                        className="p-2"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(id)}
                      className="text-red-600 hover:text-red-800"
                      aria-label="Remove product"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <div className="text-right font-semibold text-[#49372b]">
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            );
          })}
        </div>

        <aside className="bg-[#f8f5ef] p-7 h-fit">
          <h2 className="font-serif text-2xl text-[#49372b]">Order Summary</h2>

          <div className="flex justify-between mt-7 text-sm">
            <span>Subtotal</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>

          <div className="flex justify-between mt-4 text-sm">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>

          <div className="border-t border-[#ded3c3] mt-6 pt-5 flex justify-between font-semibold">
            <span>Total</span>
            <span className="text-[#aa8952]">{formatPrice(cartTotal)}</span>
          </div>

          <Link
            to="/checkout"
            className="block text-center mt-7 bg-[#49372b] text-white py-4 uppercase tracking-widest text-sm hover:bg-[#aa8952] transition"
          >
            Proceed to Checkout
          </Link>

          <Link
            to="/collections"
            className="block text-center mt-4 text-sm text-[#49372b] hover:text-[#aa8952]"
          >
            Continue Shopping
          </Link>
        </aside>
      </div>
    </section>
  );
}
