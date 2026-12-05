import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios.js";
import {
  ArrowLeft,
  Package,
  MapPin,
  User,
  CreditCard,
  Truck,
  CalendarDays,
  Phone,
  Mail,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";

const orderStatuses = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const formatPrice = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not available";

const statusColors = {
  PENDING: "bg-amber-100 text-amber-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PROCESSING: "bg-purple-100 text-purple-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const paymentColors = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-800",
  REFUNDED: "bg-purple-100 text-purple-800",
};

function InfoCard({ title, icon: Icon, children }) {
  return (
    <div className="bg-white border border-[#e9e1d6] rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Icon size={19} className="text-[#a67c43]" />
        <h3 className="font-semibold text-[#49372b]">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-[#49372b] text-right">
        {value ?? "-"}
      </span>
    </div>
  );
}

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const fetchOrder = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/orders/${id}`);

      setOrder(response.data.order || response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load order details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const updateOrderStatus = async (newStatus) => {
    try {
      setUpdating(true);
      setError("");

      const response = await api.patch(`/orders/${id}/status`, {
        orderStatus: newStatus,
      });

      setOrder((prev) => ({
        ...prev,
        ...(response.data.order || response.data),
        orderStatus: newStatus,
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update order status.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-[#80664c]">
        <RefreshCw className="animate-spin mr-2" />
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 mb-4">{error || "Order not found."}</p>
        <button
          onClick={() => navigate("/orders")}
          className="text-[#967044] underline"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const customer =
    order.customer && typeof order.customer === "object" ? order.customer : {};

  const address = order.shippingAddress || {};

  const items = order.items || [];

  const subtotal = Number(order.subtotal || 0);
  const shipping = Number(order.shippingCharge || 0);
  const discount = Number(order.discount || 0);
  const total = Number(order.totalAmount ?? subtotal + shipping - discount);

  return (
    <div className="min-h-screen bg-[#faf8f4] p-4 md:p-7">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-7">
        <div>
          <button
            onClick={() => navigate("/orders")}
            className="flex items-center gap-2 text-sm text-[#967044] mb-3 hover:text-[#49372b]"
          >
            <ArrowLeft size={17} />
            Back to Orders
          </button>

          <h1 className="text-2xl md:text-3xl font-bold text-[#49372b]">
            Order #{order.orderNumber || order._id}
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <span
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              statusColors[order.orderStatus] || "bg-gray-100 text-gray-700"
            }`}
          >
            {order.orderStatus}
          </span>

          <span
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              paymentColors[order.paymentStatus] || "bg-gray-100 text-gray-700"
            }`}
          >
            Payment: {order.paymentStatus}
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Products */}
          <InfoCard title="Ordered Products" icon={Package}>
            <div className="space-y-4">
              {items.map((item, index) => (
                <div
                  key={item._id || index}
                  className="flex flex-wrap sm:flex-nowrap items-center gap-4 border-b border-[#eee8df] pb-4 last:border-0 last:pb-0"
                >
                  <img
                    src={item.image || "/placeholder.png"}
                    alt={item.name}
                    className="w-20 h-20 object-cover rounded-lg bg-[#f4efe7]"
                  />

                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-[#49372b]">
                      {item.name}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">
                      Quantity: {item.quantity}
                    </p>
                    <p className="text-sm text-gray-500">
                      Price: {formatPrice(item.price)}
                    </p>
                  </div>

                  <p className="font-semibold text-[#49372b]">
                    {formatPrice(
                      item.subtotal ??
                        Number(item.price || 0) * Number(item.quantity || 0),
                    )}
                  </p>
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="border-t border-[#e9e1d6] mt-5 pt-4 max-w-sm ml-auto">
              <DetailRow label="Subtotal" value={formatPrice(subtotal)} />
              <DetailRow
                label="Shipping Charges"
                value={formatPrice(shipping)}
              />
              <DetailRow label="Discount" value={`-${formatPrice(discount)}`} />

              <div className="border-t border-[#e9e1d6] mt-3 pt-3 flex justify-between font-bold text-lg text-[#49372b]">
                <span>Total Amount</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </InfoCard>

          {/* Shipping */}
          <InfoCard title="Shipping Address" icon={MapPin}>
            <p className="font-semibold text-[#49372b]">
              {address.fullName || customer.name || "-"}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {address.address || "-"}
            </p>
            <p className="text-sm text-gray-600">
              {[address.city, address.state, address.pincode]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p className="text-sm text-gray-600">{address.country || ""}</p>

            <div className="flex items-center gap-2 mt-4 text-sm text-gray-600">
              <Phone size={15} />
              {address.phone || customer.phone || "Not available"}
            </div>
          </InfoCard>

          {/* Order Notes */}
          <InfoCard title="Order Notes" icon={CalendarDays}>
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {order.notes || "No additional notes for this order."}
            </p>
          </InfoCard>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer */}
          <InfoCard title="Customer Information" icon={User}>
            <p className="font-semibold text-[#49372b]">
              {customer.name || address.fullName || "Customer"}
            </p>

            <div className="flex items-center gap-2 mt-3 text-sm text-gray-600 break-all">
              <Mail size={15} />
              {customer.email || "Not available"}
            </div>

            <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
              <Phone size={15} />
              {address.phone || customer.phone || "Not available"}
            </div>
          </InfoCard>

          {/* Payment */}
          <InfoCard title="Payment Information" icon={CreditCard}>
            <DetailRow label="Payment Method" value={order.paymentMethod} />
            <DetailRow label="Payment Status" value={order.paymentStatus} />
            <DetailRow
              label="Amount Paid"
              value={
                order.paymentStatus === "PAID"
                  ? formatPrice(total)
                  : formatPrice(0)
              }
            />
          </InfoCard>

          {/* Update Status */}
          <InfoCard title="Manage Order" icon={Truck}>
            <label className="block text-sm text-gray-600 mb-2">
              Update Order Status
            </label>

            <select
              value={order.orderStatus}
              disabled={updating}
              onChange={(e) => updateOrderStatus(e.target.value)}
              className="w-full border border-[#e3d8c8] bg-[#faf8f4] rounded-lg p-3 text-sm text-[#49372b] outline-none focus:border-[#a67c43]"
            >
              {orderStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {updating && (
              <p className="text-xs text-[#a67c43] mt-3">Updating order...</p>
            )}

            <p className="text-xs text-gray-400 mt-3">
              Changes will be saved to the database.
            </p>
          </InfoCard>

          {/* Order Date */}
          <InfoCard title="Order Information" icon={Clock}>
            <DetailRow
              label="Order ID"
              value={order.orderNumber || order._id}
            />
            <DetailRow label="Created" value={formatDate(order.createdAt)} />
            <DetailRow
              label="Last Updated"
              value={formatDate(order.updatedAt)}
            />
          </InfoCard>
        </div>
      </div>
    </div>
  );
}
