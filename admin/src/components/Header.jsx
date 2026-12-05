import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Bell,
  UserCircle,
  ShoppingBag,
  ChevronDown,
  CheckCheck,
  RefreshCw,
  Clock,
  Package,
  X,
  LogOut,
  Menu,
} from "lucide-react";

import api from "../api/axios";

// ==========================================
// CONSTANTS
// ==========================================

const READ_NOTIFICATIONS_KEY = "dtarang_admin_read_notifications";

// ==========================================
// HELPER FUNCTIONS
// ==========================================

const getReadNotifications = () => {
  try {
    const data = JSON.parse(
      localStorage.getItem(READ_NOTIFICATIONS_KEY) || "[]",
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const formatDate = (date) => {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

// ==========================================
// HEADER COMPONENT
// ==========================================

export default function Header({ title, onMenuClick }) {
  const navigate = useNavigate();

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  // ADMIN USER
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dtarang_admin_user") || "null");
    } catch {
      return null;
    }
  });

  // NOTIFICATIONS
  const [orders, setOrders] = useState([]);

  const [readNotifications, setReadNotifications] =
    useState(getReadNotifications);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH ADMIN ORDERS
  // ==========================================

  const fetchNotifications = useCallback(async () => {
    setLoading(true);

    try {
      const { data } = await api.get("/orders");

      const orderList = Array.isArray(data.orders) ? data.orders : [];

      setOrders(orderList);
      setError("");
    } catch (err) {
      console.error("Notification fetch error:", err);

      setError(
        err.response?.data?.message || "Unable to load order notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==========================================
  // INITIAL FETCH AND AUTOMATIC REFRESH
  // ==========================================

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      fetchNotifications();
    }, 60000);

    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // ==========================================
  // CLOSE DROPDOWNS WHEN CLICKING OUTSIDE
  // ==========================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }

      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // ==========================================
  // SORT NEWEST ORDERS FIRST
  // ==========================================

  const sortedOrders = useMemo(() => {
    return [...orders].sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime(),
    );
  }, [orders]);

  // ==========================================
  // UNREAD NOTIFICATIONS COUNT
  // ==========================================

  const unreadCount = useMemo(() => {
    return orders.filter(
      (order) => !readNotifications.includes(String(order._id)),
    ).length;
  }, [orders, readNotifications]);

  // ==========================================
  // MARK ALL NOTIFICATIONS AS READ
  // ==========================================

  const markAllAsRead = () => {
    const allIds = orders.map((order) => String(order._id));

    setReadNotifications((previous) => {
      const updated = [...new Set([...previous, ...allIds])];

      localStorage.setItem(READ_NOTIFICATIONS_KEY, JSON.stringify(updated));

      return updated;
    });
  };

  // ==========================================
  // MARK INDIVIDUAL NOTIFICATION AS READ
  // ==========================================

  const markAsRead = (orderId) => {
    const id = String(orderId);

    setReadNotifications((previous) => {
      if (previous.includes(id)) return previous;

      const updated = [...previous, id];

      localStorage.setItem(READ_NOTIFICATIONS_KEY, JSON.stringify(updated));

      return updated;
    });
  };

  // ==========================================
  // OPEN NOTIFICATION
  // ==========================================

  const handleNotificationClick = (order) => {
    markAsRead(order._id);

    setNotificationOpen(false);

    navigate("/orders");
  };

  // ==========================================
  // ADMIN LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("dtarang_admin_token");
    localStorage.removeItem("dtarang_admin_user");

    setUser(null);
    setProfileOpen(false);

    navigate("/login", { replace: true });
  };

  // ==========================================
  // HEADER UI
  // ==========================================

  return (
    <header className="sticky top-0 z-40 flex min-h-72px w-full items-center justify-between gap-2 border-b border-[#eae3d8] bg-white/95 px-3 py-3 shadow-sm backdrop-blur-md sm:min-h-82px sm:gap-4 sm:px-7 lg:px-9">
      {/* ======================================
          LEFT SIDE - MOBILE MENU + PAGE TITLE
      ====================================== */}

      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        {/* MOBILE HAMBURGER MENU */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          title="Open Menu"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#eee7dc] bg-[#faf8f4] text-[#80683f] transition hover:border-[#c9b28d] hover:bg-[#f5efe5] md:hidden"
        >
          <Menu size={22} strokeWidth={1.8} />
        </button>

        {/* PAGE TITLE */}
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-serif text-lg font-semibold tracking-tight text-[#382d25] sm:text-2xl">
            {title || "Dashboard"}
          </h2>

          <p className="mt-1 hidden text-xs text-[#91877c] sm:block sm:text-sm">
            Welcome to your jewellery store management panel.
          </p>
        </div>
      </div>

      {/* ======================================
          RIGHT SIDE - NOTIFICATIONS + PROFILE
      ====================================== */}

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* ==================================
            NOTIFICATIONS
        ================================== */}

        <div className="relative" ref={notificationRef}>
          <button
            type="button"
            onClick={() => {
              const willOpen = !notificationOpen;

              setNotificationOpen(willOpen);
              setProfileOpen(false);

              if (willOpen) {
                fetchNotifications();
              }
            }}
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={notificationOpen}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#eee7dc] bg-[#faf8f4] text-[#80683f] transition hover:border-[#c9b28d] hover:bg-[#f5efe5] sm:h-11 sm:w-11"
          >
            <Bell size={20} strokeWidth={1.8} />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#aa8952] px-1 text-[10px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* NOTIFICATION DROPDOWN */}
          {notificationOpen && (
            <div className="absolute right-0 top-52px z-50 w-[min(370px,calc(100vw-24px))] overflow-hidden rounded-xl border border-[#e9e1d5] bg-white shadow-2xl sm:top-58px sm:w-410px">
              {/* DROPDOWN HEADER */}
              <div className="flex items-center justify-between border-b border-[#eee8df] bg-[#fcfaf6] px-4 py-3 sm:px-5 sm:py-4">
                <div>
                  <h3 className="font-serif text-base font-semibold text-[#382d25] sm:text-lg">
                    Notifications
                  </h3>

                  <p className="mt-1 text-xs text-[#93877a]">
                    Your latest store activity
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={fetchNotifications}
                    disabled={loading}
                    title="Refresh notifications"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8c7049] transition hover:bg-[#f0e9dd] disabled:opacity-50"
                  >
                    <RefreshCw
                      size={16}
                      className={loading ? "animate-spin" : ""}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => setNotificationOpen(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#91877c] transition hover:bg-[#f0e9dd]"
                    aria-label="Close notifications"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {/* UNREAD SUMMARY */}
              <div className="flex items-center justify-between gap-2 border-b border-[#f0ebe4] px-4 py-3 sm:px-5">
                <span className="text-xs font-medium text-[#82786d]">
                  {unreadCount} unread notification
                  {unreadCount !== 1 ? "s" : ""}
                </span>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#987743] transition hover:text-[#382d25]"
                  >
                    <CheckCheck size={15} />
                    Mark all as read
                  </button>
                )}
              </div>

              {/* NOTIFICATION LIST */}
              <div className="max-h-[min(430px,60vh)] overflow-y-auto">
                {/* LOADING */}
                {loading && orders.length === 0 && (
                  <div className="flex flex-col items-center justify-center gap-3 py-12">
                    <RefreshCw
                      size={23}
                      className="animate-spin text-[#aa8952]"
                    />

                    <p className="text-sm text-[#91877c]">
                      Loading notifications...
                    </p>
                  </div>
                )}

                {/* ERROR */}
                {!loading && error && orders.length === 0 && (
                  <div className="px-6 py-10 text-center">
                    <p className="text-sm font-medium text-red-600">{error}</p>

                    <button
                      type="button"
                      onClick={fetchNotifications}
                      className="mt-4 rounded-lg bg-[#aa8952] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8c6d3d]"
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {/* EMPTY STATE */}
                {!loading && !error && sortedOrders.length === 0 && (
                  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#f5efe4] text-[#aa8952]">
                      <Bell size={25} />
                    </div>

                    <h4 className="text-sm font-semibold text-[#493b30]">
                      No notifications yet
                    </h4>

                    <p className="mt-2 max-w-230px text-xs leading-5 text-[#958b80]">
                      New customer orders will appear here when received.
                    </p>
                  </div>
                )}

                {/* ORDER NOTIFICATIONS */}
                {sortedOrders.map((order) => {
                  const isRead = readNotifications.includes(String(order._id));

                  const customerName = order.customer?.name || "Customer";

                  const orderNumber = String(order._id).slice(-8).toUpperCase();

                  return (
                    <button
                      type="button"
                      key={order._id}
                      onClick={() => handleNotificationClick(order)}
                      className={`flex w-full gap-3 border-b border-[#f1ede7] px-4 py-4 text-left transition hover:bg-[#faf8f4] sm:px-5 ${
                        !isRead ? "bg-[#fcfaf6]" : "bg-white"
                      }`}
                    >
                      <div className="relative mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f2eadc] text-[#9a7846]">
                        <ShoppingBag size={18} />

                        {!isRead && (
                          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#aa8952]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-[#493b30]">
                            New Order Received
                          </p>

                          {!isRead && (
                            <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#aa8952]" />
                          )}
                        </div>

                        <p className="mt-1 wrap-break-words text-xs text-[#82786d]">
                          Order #{orderNumber} from {customerName}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-[#987743]">
                            {formatCurrency(order.totalAmount)}
                          </span>

                          <span className="rounded-full bg-[#f2eee7] px-2 py-1 text-[10px] font-semibold uppercase text-[#75634a]">
                            {order.orderStatus || "PENDING"}
                          </span>
                        </div>

                        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-[#a0988e]">
                          <Clock size={12} />
                          {formatDate(order.createdAt)}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* DROPDOWN FOOTER */}
              <div className="border-t border-[#eee8df] bg-[#fcfaf6] p-3">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationOpen(false);
                    navigate("/orders");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#aa8952] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#8c6d3d]"
                >
                  <Package size={15} />
                  View All Orders
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ==================================
            ADMIN PROFILE
        ================================== */}

        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((previous) => !previous);
              setNotificationOpen(false);
            }}
            aria-label="Admin profile"
            aria-expanded={profileOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#eee7dc] bg-white p-1.5 transition hover:bg-[#faf8f4] sm:h-auto sm:w-auto sm:gap-3 sm:px-3 sm:py-2"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2eadc] text-[#9a7846] sm:h-9 sm:w-9">
              <UserCircle size={25} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-130px truncate text-sm font-semibold text-[#382d25]">
                {user?.name || "Admin"}
              </p>

              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#9a7846]">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-[#958b80] transition sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* PROFILE DROPDOWN */}
          {profileOpen && (
            <div className="absolute right-0 top-52px z-50 w-[min(240px,calc(100vw-24px))] overflow-hidden rounded-xl border border-[#e9e1d5] bg-white shadow-xl sm:top-58px">
              <div className="border-b border-[#eee8df] bg-[#fcfaf6] px-4 py-4">
                <p className="truncate text-sm font-semibold text-[#382d25]">
                  {user?.name || "Admin"}
                </p>

                <p className="mt-1 break-all text-xs text-[#958b80]">
                  {user?.email || "Administrator Account"}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
