import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import api from "../components/services/api";

// ==========================================
// LOAD RAZORPAY CHECKOUT SCRIPT
// ==========================================

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });

// ==========================================
// CHECKOUT PAGE
// ==========================================

export default function Checkout() {
  const shop = useShop();
  const auth = useAuth();
  const navigate = useNavigate();

  // Supports either cartItems or cart from ShopContext.
  const rawCart = shop.cartItems || shop.cart || shop.cartData || [];

  const cartItems = useMemo(() => {
    if (Array.isArray(rawCart)) {
      return rawCart;
    }

    if (rawCart && typeof rawCart === "object") {
      return Object.values(rawCart);
    }

    return [];
  }, [rawCart]);

  const clearCart = shop.clearCart;

  const user = auth.user || {};

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const [formData, setFormData] = useState({
    name: user.name || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  // ======================================
  // CART CALCULATIONS
  // ======================================

  const normalizedItems = useMemo(
    () =>
      cartItems.map((item) => ({
        ...item,
        productId: String(
          item._id || item.id || item.productId || item.product?._id || "",
        ),
        quantity: Number(item.quantity || item.qty || 1),
        displayName: item.name || item.product?.name || "Jewellery Product",
        displayPrice: Number(item.price || item.product?.price || 0),
        displayImage:
          item.thumbnail ||
          item.image ||
          item.images?.[0] ||
          item.product?.thumbnail ||
          item.product?.images?.[0] ||
          "",
      })),
    [cartItems],
  );

  const subtotal = normalizedItems.reduce(
    (sum, item) => sum + item.displayPrice * item.quantity,
    0,
  );

  const shippingCharge = 0;
  const totalAmount = subtotal + shippingCharge;

  // ======================================
  // FORM HANDLER
  // ======================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  // ======================================
  // VALIDATE CHECKOUT
  // ======================================

  const validateCheckout = () => {
    if (!normalizedItems.length) {
      return "Your shopping bag is empty.";
    }

    for (const item of normalizedItems) {
      if (!/^[a-f\d]{24}$/i.test(item.productId)) {
        return "A product in your cart has an invalid ID. Please remove it and add the product again.";
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return "Please check the quantity of your products.";
      }
    }

    if (!formData.name.trim()) {
      return "Please enter your full name.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }

    if (!formData.address.trim()) {
      return "Please enter your complete address.";
    }

    if (!formData.city.trim()) {
      return "Please enter your city.";
    }

    if (!formData.state.trim()) {
      return "Please enter your state.";
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      return "Please enter a valid 6-digit PIN code.";
    }

    return "";
  };

  // ======================================
  // CLEAR CART SAFELY
  // ======================================

  const handleClearCart = async () => {
    if (typeof clearCart === "function") {
      await clearCart();
    }
  };

  // ======================================
  // PLACE ORDER
  // ======================================

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    const validationError = validateCheckout();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        items: normalizedItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),

        shippingAddress: {
          fullName: formData.name.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          state: formData.state.trim(),
          pincode: formData.pincode.trim(),
          country: "India",
        },

        paymentMethod,
      };

      // Create order on backend.
      const response = await api.post("/orders", payload);

      const data = response.data;

      if (!data.success) {
        throw new Error(data.message || "Unable to create your order.");
      }

      // ==================================
      // COD SUCCESS
      // ==================================

      if (paymentMethod === "COD") {
        await handleClearCart();

        navigate("/order-success", {
          state: {
            order: data.order,
            orderNumber: data.order?.orderNumber,
          },
        });

        return;
      }

      // ==================================
      // ONLINE PAYMENT
      // ==================================

      if (!data.razorpay?.keyId || !data.razorpay?.razorpayOrderId) {
        throw new Error(
          "Razorpay order details are missing. Please try again.",
        );
      }

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error(
          "Unable to load Razorpay. Please check your internet connection.",
        );
      }

      const options = {
        key: data.razorpay.keyId,

        amount: data.razorpay.amount,

        currency: data.razorpay.currency || "INR",

        name: "D'Tarang Fine Jewellery",

        description: "Purchase from D'Tarang",

        order_id: data.razorpay.razorpayOrderId,

        prefill: {
          name: formData.name,
          email: user.email || "",
          contact: formData.phone,
        },

        notes: {
          address: formData.address,
        },

        theme: {
          color: "#AA8952",
        },

        // Razorpay returns these values after successful checkout.
        handler: async (razorpayResponse) => {
          try {
            const verificationResponse = await api.post(
              "/orders/verify-payment",
              {
                razorpay_order_id: razorpayResponse.razorpay_order_id,

                razorpay_payment_id: razorpayResponse.razorpay_payment_id,

                razorpay_signature: razorpayResponse.razorpay_signature,
              },
            );

            if (!verificationResponse.data.success) {
              throw new Error(
                verificationResponse.data.message ||
                  "Payment verification failed.",
              );
            }

            await handleClearCart();

            navigate("/order-success", {
              state: {
                order: verificationResponse.data.order,
                orderNumber: verificationResponse.data.order?.orderNumber,
              },
            });
          } catch (verificationError) {
            console.error("PAYMENT VERIFICATION ERROR:", verificationError);

            setError(
              verificationError.response?.data?.message ||
                verificationError.message ||
                "Payment was received but verification failed. Please contact D'Tarang support with your payment ID.",
            );

            setLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", (paymentError) => {
        console.error("RAZORPAY PAYMENT FAILED:", paymentError);

        setError(
          paymentError.error?.description ||
            "Payment failed. Please try again.",
        );

        setLoading(false);
      });

      razorpayInstance.open();
    } catch (requestError) {
      console.error("CHECKOUT ERROR:", requestError);

      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Something went wrong. Please try again.",
      );

      setLoading(false);
    }
  };

  // ======================================
  // EMPTY CART
  // ======================================

  if (!normalizedItems.length) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-5 text-center bg-[#faf8f4]">
        <h2 className="text-2xl font-serif text-[#382d25] mb-3">
          Your Shopping Bag is Empty
        </h2>

        <p className="text-sm text-[#786d62] mb-7">
          Add your favourite jewellery pieces before proceeding to checkout.
        </p>

        <Link
          to="/collections"
          className="bg-[#aa8952] text-white px-8 py-3 text-xs tracking-[0.2em] uppercase hover:bg-[#8d7042] transition"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  // ======================================
  // CHECKOUT UI
  // ======================================

  return (
    <div className="min-h-screen bg-[#faf8f4] py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        {/* PAGE HEADING */}

        <div className="text-center mb-12">
          <p className="text-[#aa8952] text-xs tracking-[0.3em] uppercase mb-3">
            D'Tarang Fine Jewellery
          </p>

          <h1 className="font-serif text-3xl md:text-4xl text-[#382d25]">
            Secure Checkout
          </h1>

          <p className="text-sm text-[#82776c] mt-3">
            Complete your details to place your order.
          </p>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* LEFT SECTION */}

            <div className="lg:col-span-2 space-y-8">
              {/* SHIPPING DETAILS */}

              <section className="bg-white border border-[#e9e1d5] p-6 md:p-8">
                <div className="flex items-center justify-between mb-7">
                  <h2 className="font-serif text-xl text-[#382d25]">
                    Shipping Information
                  </h2>

                  <span className="text-xs text-[#aa8952]">Step 01</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-xs text-[#66594d] mb-2">
                      Full Name *
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      className="w-full border border-[#e4dbce] px-4 py-3 text-sm outline-none focus:border-[#aa8952]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#66594d] mb-2">
                      Mobile Number *
                    </label>

                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      autoComplete="tel"
                      className="w-full border border-[#e4dbce] px-4 py-3 text-sm outline-none focus:border-[#aa8952]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#66594d] mb-2">
                      PIN Code *
                    </label>

                    <input
                      type="text"
                      name="pincode"
                      value={formData.pincode}
                      onChange={handleChange}
                      maxLength={6}
                      placeholder="6-digit PIN code"
                      autoComplete="postal-code"
                      className="w-full border border-[#e4dbce] px-4 py-3 text-sm outline-none focus:border-[#aa8952]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs text-[#66594d] mb-2">
                      Complete Address *
                    </label>

                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows={3}
                      placeholder="House number, street, area, landmark"
                      autoComplete="street-address"
                      className="w-full border border-[#e4dbce] px-4 py-3 text-sm outline-none resize-none focus:border-[#aa8952]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#66594d] mb-2">
                      City *
                    </label>

                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      autoComplete="address-level2"
                      className="w-full border border-[#e4dbce] px-4 py-3 text-sm outline-none focus:border-[#aa8952]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#66594d] mb-2">
                      State *
                    </label>

                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      autoComplete="address-level1"
                      className="w-full border border-[#e4dbce] px-4 py-3 text-sm outline-none focus:border-[#aa8952]"
                    />
                  </div>
                </div>
              </section>

              {/* PAYMENT METHOD */}

              <section className="bg-white border border-[#e9e1d5] p-6 md:p-8">
                <div className="flex items-center justify-between mb-7">
                  <h2 className="font-serif text-xl text-[#382d25]">
                    Payment Method
                  </h2>

                  <span className="text-xs text-[#aa8952]">Step 02</span>
                </div>

                <div className="space-y-4">
                  {/* COD */}

                  <label
                    className={`flex items-center gap-4 border p-5 cursor-pointer transition ${
                      paymentMethod === "COD"
                        ? "border-[#aa8952] bg-[#fbf9f5]"
                        : "border-[#e9e1d5]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="accent-[#aa8952]"
                    />

                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#382d25]">
                        Cash on Delivery
                      </p>

                      <p className="text-xs text-[#82776c] mt-1">
                        Pay when your jewellery is delivered.
                      </p>
                    </div>
                  </label>

                  {/* ONLINE PAYMENT */}

                  <label
                    className={`flex items-center gap-4 border p-5 cursor-pointer transition ${
                      paymentMethod === "ONLINE"
                        ? "border-[#aa8952] bg-[#fbf9f5]"
                        : "border-[#e9e1d5]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="ONLINE"
                      checked={paymentMethod === "ONLINE"}
                      onChange={() => setPaymentMethod("ONLINE")}
                      className="accent-[#aa8952]"
                    />

                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#382d25]">
                        Pay Online
                      </p>

                      <p className="text-xs text-[#82776c] mt-1">
                        Secure payment using Razorpay.
                      </p>

                      <p className="text-[10px] text-[#aa8952] mt-2 tracking-wider uppercase">
                        UPI · Cards · Net Banking · Wallets
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-[#aa8952]">
                      RAZORPAY
                    </span>
                  </label>
                </div>
              </section>

              {/* ERROR MESSAGE */}

              {error && (
                <div className="border border-red-200 bg-red-50 text-red-700 px-5 py-4 text-sm">
                  {error}
                </div>
              )}
            </div>

            {/* RIGHT SECTION — ORDER SUMMARY */}

            <aside className="lg:col-span-1">
              <div className="bg-white border border-[#e9e1d5] p-6 md:p-7 lg:sticky lg:top-24">
                <h2 className="font-serif text-xl text-[#382d25] mb-7">
                  Order Summary
                </h2>

                <div className="space-y-5 max-h-360px overflow-y-auto pr-1">
                  {normalizedItems.map((item, index) => (
                    <div
                      key={`${item.productId}-${index}`}
                      className="flex gap-4"
                    >
                      <div className="w-16 h-20 shrink-0 bg-[#f7f4ef]">
                        {item.displayImage ? (
                          <img
                            src={item.displayImage}
                            alt={item.displayName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[#aa8952]">
                            D'T
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-[#382d25] line-clamp-2">
                          {item.displayName}
                        </p>

                        <p className="text-xs text-[#82776c] mt-2">
                          Quantity: {item.quantity}
                        </p>

                        <p className="text-sm text-[#aa8952] mt-2">
                          ₹
                          {(item.displayPrice * item.quantity).toLocaleString(
                            "en-IN",
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#eee7dc] mt-7 pt-5 space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#82776c]">Subtotal</span>

                    <span className="text-[#382d25]">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-[#82776c]">Shipping</span>

                    <span className="text-[#aa8952]">Free</span>
                  </div>

                  <div className="border-t border-[#eee7dc] pt-5 flex justify-between">
                    <span className="font-serif text-lg text-[#382d25]">
                      Total
                    </span>

                    <span className="font-serif text-xl text-[#aa8952]">
                      ₹{totalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-8 bg-[#aa8952] hover:bg-[#8d7042] disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 text-xs tracking-[0.2em] uppercase transition"
                >
                  {loading
                    ? "Processing..."
                    : paymentMethod === "ONLINE"
                      ? "Proceed to Payment"
                      : "Place Order"}
                </button>

                <p className="text-[11px] text-center text-[#82776c] mt-5 leading-relaxed">
                  Your order details are securely processed. Online payments are
                  verified by our server.
                </p>

                <div className="text-center mt-5">
                  <Link
                    to="/cart"
                    className="text-xs text-[#aa8952] hover:underline"
                  >
                    Return to Shopping Bag
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
