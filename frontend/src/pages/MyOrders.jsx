import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../components/services/api";

const formatPrice = (price) => `₹${Number(price || 0).toLocaleString("en-IN")}`;

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/my-orders");

        setOrders(Array.isArray(data) ? data : data.orders || data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="container py-24 text-center">Loading your orders...</div>
    );
  }

  return (
    <section className="container py-14 min-h-[70vh]">
      <p className="text-xs tracking-[0.25em] uppercase text-[#aa8952]">
        Your Account
      </p>

      <h1 className="font-serif text-4xl text-[#49372b] mt-2 mb-10">
        My Orders
      </h1>

      {error && <p className="text-red-600 mb-5">{error}</p>}

      {!orders.length && !error && (
        <div className="text-center py-16 bg-[#f8f5ef]">
          <h2 className="font-serif text-2xl text-[#49372b]">No Orders Yet</h2>

          <p className="text-gray-500 mt-3">
            Your jewellery orders will appear here.
          </p>

          <Link
            to="/collections"
            className="inline-block mt-6 bg-[#49372b] text-white px-8 py-3"
          >
            Explore Collections
          </Link>
        </div>
      )}

      <div className="space-y-5">
        {orders.map((order) => (
          <div key={order._id} className="border border-[#e9dfd0] p-6">
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <p className="text-xs text-gray-500">Order Number</p>

                <p className="font-semibold text-[#49372b] mt-1">
                  {order.orderNumber || order._id}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">Order Status</p>

                <span className="inline-block mt-1 text-sm text-[#aa8952] font-semibold">
                  {order.orderStatus || "Processing"}
                </span>
              </div>

              <div>
                <p className="text-xs text-gray-500">Total Amount</p>

                <p className="font-semibold text-[#49372b] mt-1">
                  {formatPrice(order.totalAmount)}
                </p>
              </div>
            </div>

            <div className="border-t border-[#e9dfd0] mt-5 pt-5 space-y-3">
              {order.items?.map((item, index) => (
                <div
                  key={item._id || index}
                  className="flex justify-between text-sm gap-4"
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>

                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-500 mt-5">
              Payment: {order.paymentMethod || "COD"}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
