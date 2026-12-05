import React, { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Package,
  ShoppingBag,
  IndianRupee,
  AlertCircle,
  Eye,
} from "lucide-react";

import api from "../api/axios";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-blue-100 text-blue-800",
    PROCESSING: "bg-purple-100 text-purple-800",
    SHIPPED: "bg-indigo-100 text-indigo-800",
    DELIVERED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
  };

  return styles[status] || "bg-gray-100 text-gray-700";
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);

  // =====================================
  // FETCH ALL ORDERS
  // =====================================

  const fetchOrders = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/orders");

      const data = response.data;

      const fetchedOrders = Array.isArray(data)
        ? data
        : Array.isArray(data?.orders)
          ? data.orders
          : Array.isArray(data?.data?.orders)
            ? data.data.orders
            : [];

      setOrders(fetchedOrders);
    } catch (err) {
      console.error("FETCH ORDERS ERROR:", err);

      const message =
        err.response?.data?.message ||
        (err.response?.status === 401
          ? "Your admin session has expired. Please log in again."
          : err.response?.status === 403
            ? "You do not have permission to view orders. Please check your admin account role."
            : "Unable to load orders. Please check your backend connection.");

      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // =====================================
  // UPDATE ORDER STATUS
  // =====================================

  const handleStatusChange = async (orderId, newStatus) => {
    if (!orderId || !newStatus) return;

    try {
      setUpdatingId(orderId);
      setError("");

      const response = await api.patch(`/orders/${orderId}/status`, {
        orderStatus: newStatus,
      });

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Unable to update order status.",
        );
      }

      await fetchOrders(true);

      if (selectedOrder?._id === orderId) {
        setSelectedOrder(response.data.order);
      }
    } catch (err) {
      console.error("UPDATE ORDER ERROR:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update order status.",
      );
    } finally {
      setUpdatingId("");
    }
  };

  // =====================================
  // STATISTICS
  // =====================================

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) =>
      order.orderStatus === "PENDING" || order.orderStatus === "CONFIRMED",
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "DELIVERED",
  ).length;

  const totalRevenue = orders
    .filter(
      (order) =>
        order.paymentStatus === "PAID" || order.paymentMethod === "COD",
    )
    .reduce((total, order) => total + Number(order.totalAmount || 0), 0);

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-[#aa8952] mx-auto" />
          <p className="mt-4 text-sm text-gray-500">Loading orders...</p>
        </div>
      </div>
    );
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-[#382d25]">
            Orders
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage and track all D'Tarang customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#aa8952] text-white text-sm hover:bg-[#8d7042] disabled:opacity-60"
        >
          <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
          Refresh Orders
        </button>
      </div>

      {/* ERROR */}

      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 text-red-700">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* STATISTICS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Total Orders</p>
            <ShoppingBag className="text-[#aa8952]" size={22} />
          </div>

          <h2 className="text-2xl font-semibold text-[#382d25] mt-3">
            {totalOrders}
          </h2>
        </div>

        <div className="bg-white border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Pending / Confirmed</p>
            <Package className="text-yellow-600" size={22} />
          </div>

          <h2 className="text-2xl font-semibold text-[#382d25] mt-3">
            {pendingOrders}
          </h2>
        </div>

        <div className="bg-white border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Delivered Orders</p>
            <Package className="text-green-600" size={22} />
          </div>

          <h2 className="text-2xl font-semibold text-[#382d25] mt-3">
            {deliveredOrders}
          </h2>
        </div>

        <div className="bg-white border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Order Value</p>
            <IndianRupee className="text-[#aa8952]" size={22} />
          </div>

          <h2 className="text-2xl font-semibold text-[#382d25] mt-3">
            {formatCurrency(totalRevenue)}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Includes COD order value and paid online orders
          </p>
        </div>
      </div>

      {/* ORDERS TABLE */}

      <div className="bg-white border border-gray-200">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="font-semibold text-[#382d25]">
            All Orders ({orders.length})
          </h2>

          <span className="text-xs text-gray-500">Latest orders first</span>
        </div>

        {orders.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingBag size={42} className="mx-auto text-gray-300" />

            <h3 className="mt-4 font-medium text-gray-700">No Orders Found</h3>

            <p className="mt-2 text-sm text-gray-500">
              Orders placed by customers will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-1050px text-left">
              <thead className="bg-[#faf8f4]">
                <tr className="text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Items</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => {
                  const customer = order.customer || {};

                  const customerName =
                    customer.name ||
                    order.shippingAddress?.fullName ||
                    "Customer";

                  const customerEmail = customer.email || "-";

                  const itemCount = (order.items || []).reduce(
                    (sum, item) => sum + Number(item.quantity || 0),
                    0,
                  );

                  return (
                    <tr
                      key={order._id}
                      className="hover:bg-[#faf8f4]/70 transition"
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-[#aa8952]">
                          {order.orderNumber || order._id}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {String(order._id || "").slice(-8)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-800">
                          {customerName}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {customerEmail}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {itemCount} item(s)
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-[#382d25]">
                        {formatCurrency(order.totalAmount)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-xs font-medium text-gray-700">
                          {order.paymentMethod || "-"}
                        </p>

                        <span
                          className={`inline-block mt-1 px-2 py-1 text-[10px] rounded ${
                            order.paymentStatus === "PAID"
                              ? "bg-green-100 text-green-700"
                              : order.paymentStatus === "FAILED"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {order.paymentStatus || "PENDING"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={order.orderStatus || "PENDING"}
                          disabled={
                            updatingId === order._id ||
                            order.orderStatus === "CANCELLED"
                          }
                          onChange={(event) =>
                            handleStatusChange(order._id, event.target.value)
                          }
                          className={`px-3 py-2 text-xs rounded border-0 outline-none cursor-pointer disabled:opacity-60 ${getStatusStyle(
                            order.orderStatus,
                          )}`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {updatingId === order._id && (
                          <p className="text-[10px] text-gray-400 mt-1">
                            Updating...
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-2 text-xs text-[#aa8952] hover:text-[#382d25]"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b pb-4">
              <div>
                <h2 className="text-xl font-serif text-[#382d25]">
                  Order Details
                </h2>
                <p className="text-sm text-[#aa8952] mt-1">
                  {selectedOrder.orderNumber || selectedOrder._id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="text-gray-500 hover:text-black text-2xl"
              >
                &times;
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 py-5 text-sm">
              <div>
                <p className="text-gray-400 text-xs mb-1">Customer</p>
                <p className="text-gray-800">
                  {selectedOrder.customer?.name ||
                    selectedOrder.shippingAddress?.fullName ||
                    "Customer"}
                </p>
                <p className="text-gray-500 mt-1">
                  {selectedOrder.customer?.email || "-"}
                </p>
                <p className="text-gray-500 mt-1">
                  {selectedOrder.shippingAddress?.phone || "-"}
                </p>
              </div>

              <div>
                <p className="text-gray-400 text-xs mb-1">Shipping Address</p>
                <p className="text-gray-700">
                  {selectedOrder.shippingAddress?.address}
                </p>
                <p className="text-gray-700">
                  {selectedOrder.shippingAddress?.city},{" "}
                  {selectedOrder.shippingAddress?.state}
                </p>
                <p className="text-gray-700">
                  {selectedOrder.shippingAddress?.pincode}
                </p>
              </div>
            </div>

            <div className="border-t border-b py-5 space-y-4">
              <h3 className="font-medium text-[#382d25]">Products Ordered</h3>

              {(selectedOrder.items || []).map((item, index) => (
                <div
                  key={`${item.product?._id || item.product || index}`}
                  className="flex justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Quantity: {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>

                  <p className="font-medium text-gray-800">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>{formatCurrency(selectedOrder.subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span>{formatCurrency(selectedOrder.shippingCharge)}</span>
              </div>

              <div className="flex justify-between font-semibold text-lg pt-3 border-t">
                <span>Total</span>
                <span className="text-[#aa8952]">
                  {formatCurrency(selectedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="w-full mt-6 py-3 bg-[#aa8952] text-white text-sm hover:bg-[#8d7042]"
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
