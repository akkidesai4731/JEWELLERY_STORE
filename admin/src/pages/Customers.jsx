import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  Phone,
  CalendarDays,
  AlertCircle,
  UserRound,
} from "lucide-react";

import api from "../api/axios";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchCustomers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/customers");

      const data = response.data;

      const customerList = Array.isArray(data?.customers)
        ? data.customers
        : Array.isArray(data?.data?.customers)
          ? data.data.customers
          : [];

      setCustomers(customerList);
    } catch (err) {
      console.error("Customers fetch error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load customers. Please try again.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) => {
      return (
        customer.name?.toLowerCase().includes(query) ||
        customer.email?.toLowerCase().includes(query) ||
        customer.phone?.toLowerCase().includes(query)
      );
    });
  }, [customers, search]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#382d25]">Customers</h1>

          <p className="mt-2 text-gray-500">
            Manage your jewellery store customers here.
          </p>
        </div>

        <button
          onClick={() => fetchCustomers(true)}
          disabled={refreshing}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#aa8952] px-5 py-3 text-white hover:bg-[#927344] disabled:opacity-60"
        >
          <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Customer count */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#eee5d8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Customers</p>

              <h2 className="mt-2 text-3xl font-bold text-[#382d25]">
                {customers.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#f7f0e5] p-4 text-[#aa8952]">
              <Users size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#eee5d8] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Showing Customers</p>

              <h2 className="mt-2 text-3xl font-bold text-[#382d25]">
                {filteredCustomers.length}
              </h2>
            </div>

            <div className="rounded-xl bg-[#f7f0e5] p-4 text-[#aa8952]">
              <UserRound size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 rounded-xl border border-[#eee5d8] bg-white px-4 py-3 shadow-sm">
        <Search size={19} className="text-gray-400" />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name, email or phone..."
          className="w-full bg-transparent text-sm outline-none"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      {/* Customers table */}
      <div className="overflow-hidden rounded-xl border border-[#eee5d8] bg-white shadow-sm">
        <div className="border-b border-[#eee5d8] px-5 py-4">
          <h2 className="font-semibold text-[#382d25]">Registered Customers</h2>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-500">
            <RefreshCw size={22} className="mr-3 animate-spin" />
            Loading customers...
          </div>
        ) : error ? (
          <div className="py-12 text-center text-gray-500">
            Customer information could not be loaded.
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={40} className="mx-auto mb-3 text-gray-300" />

            <h3 className="font-semibold text-gray-700">
              {search ? "No matching customers found" : "No customers yet"}
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              {search
                ? "Try searching with another name, email or phone number."
                : "Customers who register on your website will appear here."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-750px text-left">
              <thead className="bg-[#faf8f4] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Joined Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#f0ebe3]">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer._id}
                    className="transition hover:bg-[#fdfbf8]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f5ecdd] font-semibold text-[#9b7840]">
                          {customer.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <p className="font-semibold text-[#382d25]">
                            {customer.name || "Customer"}
                          </p>

                          <p className="text-xs text-gray-400">Customer</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-2 text-sm text-gray-600">
                        <p className="flex items-center gap-2">
                          <Mail size={15} className="text-[#aa8952]" />
                          {customer.email || "—"}
                        </p>

                        <p className="flex items-center gap-2">
                          <Phone size={15} className="text-[#aa8952]" />
                          {customer.phone || "Not provided"}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={16} className="text-[#aa8952]" />
                        {formatDate(customer.createdAt)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          customer.isActive === false
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {customer.isActive === false ? "Inactive" : "Active"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
