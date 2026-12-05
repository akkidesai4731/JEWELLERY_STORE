import { useEffect, useState } from "react";
import {
  Store,
  SlidersHorizontal,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  MapPin,
  Mail,
  Phone,
  Building2,
  Package,
  Users,
  CreditCard,
  IndianRupee,
} from "lucide-react";

const DEFAULT_SETTINGS = {
  storeName: "D'Tarang",
  storeEmail: "",
  storePhone: "",
  storeAddress: "",
  gstNumber: "",
  currency: "INR",
  timezone: "Asia/Kolkata",
  lowStockLimit: 5,
  adminName: "Store Admin",
  adminEmail: "",
  notifications: {
    newOrders: true,
    paymentUpdates: true,
    lowStock: true,
    newCustomers: false,
    orderStatus: true,
  },
};

const STORAGE_KEY = "dtarang_admin_settings";

function SettingsField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  icon: Icon,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#51463c]">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a58a67]"
          />
        )}

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-xl border border-[#e8e0d5] bg-white py-3 pr-4 text-sm text-[#382d25] outline-none transition focus:border-[#ad803e] focus:ring-2 focus:ring-[#ad803e]/10 ${
            Icon ? "pl-10" : "pl-4"
          }`}
        />
      </div>
    </div>
  );
}

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#f0ebe4] py-4 last:border-0">
      <div>
        <h4 className="text-sm font-semibold text-[#382d25]">{title}</h4>
        <p className="mt-1 text-xs leading-5 text-[#8a8178]">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[#aa7936]" : "bg-[#d6d0c8]"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function Settings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      return {
        ...DEFAULT_SETTINGS,
        ...saved,
        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...(saved?.notifications || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    const admin = JSON.parse(
      localStorage.getItem("dtarang_admin_user") || "null",
    );

    if (admin) {
      setSettings((prev) => ({
        ...prev,
        adminName: admin.name || prev.adminName,
        adminEmail: admin.email || prev.adminEmail,
      }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleNotificationChange = (key) => {
    setSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setMessage("Settings saved successfully.");

      window.setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage("Unable to save settings. Please try again.");
    }
  };

  const handleReset = () => {
    const confirmReset = window.confirm(
      "Are you sure you want to reset all settings?",
    );

    if (!confirmReset) return;

    setSettings(DEFAULT_SETTINGS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS));
    setMessage("Settings have been reset.");

    window.setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f8f6f2] p-5 md:p-8">
      {/* PAGE HEADING */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#302720]">Settings</h1>
          <p className="mt-1 text-sm text-[#8a8178]">
            Manage your jewellery store and admin preferences.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 rounded-xl border border-[#e4dbcf] bg-white px-4 py-3 text-sm font-medium text-[#6c6258] transition hover:bg-[#f5f0e8]"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            form="settings-form"
            className="flex items-center gap-2 rounded-xl bg-[#a87936] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8f642c]"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-5 rounded-xl border border-[#d8c6a8] bg-[#f4eddf] px-4 py-3 text-sm font-medium text-[#765528]">
          {message}
        </div>
      )}

      <form id="settings-form" onSubmit={handleSave}>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* STORE INFORMATION */}
          <section className="overflow-hidden rounded-2xl border border-[#eee8df] bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-[#f0ebe4] p-5">
              <div className="rounded-xl bg-[#f7efe2] p-3 text-[#a87936]">
                <Store size={21} />
              </div>
              <div>
                <h2 className="font-bold text-[#382d25]">Store Information</h2>
                <p className="mt-1 text-xs text-[#948a80]">
                  Basic details about your jewellery store
                </p>
              </div>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <SettingsField
                label="Store Name"
                name="storeName"
                value={settings.storeName}
                onChange={handleChange}
                placeholder="Enter store name"
                icon={Building2}
              />

              <SettingsField
                label="Store Email"
                name="storeEmail"
                value={settings.storeEmail}
                onChange={handleChange}
                placeholder="store@example.com"
                type="email"
                icon={Mail}
              />

              <SettingsField
                label="Contact Number"
                name="storePhone"
                value={settings.storePhone}
                onChange={handleChange}
                placeholder="Enter contact number"
                icon={Phone}
              />

              <SettingsField
                label="GST Number"
                name="gstNumber"
                value={settings.gstNumber}
                onChange={handleChange}
                placeholder="Enter GST number"
              />

              <div className="sm:col-span-2">
                <SettingsField
                  label="Store Address"
                  name="storeAddress"
                  value={settings.storeAddress}
                  onChange={handleChange}
                  placeholder="Enter complete store address"
                  icon={MapPin}
                />
              </div>
            </div>
          </section>

          {/* GENERAL PREFERENCES */}
          <section className="overflow-hidden rounded-2xl border border-[#eee8df] bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-[#f0ebe4] p-5">
              <div className="rounded-xl bg-[#f7efe2] p-3 text-[#a87936]">
                <SlidersHorizontal size={21} />
              </div>
              <div>
                <h2 className="font-bold text-[#382d25]">
                  General Preferences
                </h2>
                <p className="mt-1 text-xs text-[#948a80]">
                  Configure currency and inventory preferences
                </p>
              </div>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#51463c]">
                  Store Currency
                </label>
                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a58a67]"
                  />
                  <select
                    name="currency"
                    value={settings.currency}
                    onChange={handleChange}
                    className="w-full appearance-none rounded-xl border border-[#e8e0d5] bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#ad803e]"
                  >
                    <option value="INR">Indian Rupee (₹ - INR)</option>
                    <option value="USD">US Dollar ($ - USD)</option>
                    <option value="EUR">Euro (€ - EUR)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#51463c]">
                  Time Zone
                </label>
                <select
                  name="timezone"
                  value={settings.timezone}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#e8e0d5] bg-white px-4 py-3 text-sm outline-none focus:border-[#ad803e]"
                >
                  <option value="Asia/Kolkata">
                    India Standard Time (IST)
                  </option>
                  <option value="Asia/Dubai">Gulf Standard Time (GST)</option>
                  <option value="Europe/London">
                    Greenwich Mean Time (GMT)
                  </option>
                  <option value="America/New_York">Eastern Time (ET)</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[#51463c]">
                  Low Stock Alert Limit
                </label>
                <div className="relative">
                  <Package
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a58a67]"
                  />
                  <input
                    type="number"
                    name="lowStockLimit"
                    min="0"
                    max="1000"
                    value={settings.lowStockLimit}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[#e8e0d5] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#ad803e]"
                  />
                </div>
                <p className="mt-2 text-xs text-[#948a80]">
                  Products at or below this quantity should be treated as low
                  stock.
                </p>
              </div>
            </div>
          </section>

          {/* NOTIFICATION SETTINGS */}
          <section className="overflow-hidden rounded-2xl border border-[#eee8df] bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-[#f0ebe4] p-5">
              <div className="rounded-xl bg-[#f7efe2] p-3 text-[#a87936]">
                <Bell size={21} />
              </div>
              <div>
                <h2 className="font-bold text-[#382d25]">
                  Notification Preferences
                </h2>
                <p className="mt-1 text-xs text-[#948a80]">
                  Choose which store alerts you want to enable
                </p>
              </div>
            </div>

            <div className="px-5">
              <ToggleRow
                title="New Order Notifications"
                description="Receive an alert when a customer places a new order."
                checked={settings.notifications.newOrders}
                onChange={() => handleNotificationChange("newOrders")}
              />

              <ToggleRow
                title="Payment Updates"
                description="Get notified about successful or failed payments."
                checked={settings.notifications.paymentUpdates}
                onChange={() => handleNotificationChange("paymentUpdates")}
              />

              <ToggleRow
                title="Low Stock Alerts"
                description="Get alerts when product stock reaches your configured limit."
                checked={settings.notifications.lowStock}
                onChange={() => handleNotificationChange("lowStock")}
              />

              <ToggleRow
                title="New Customer Alerts"
                description="Get notified when a new customer registers."
                checked={settings.notifications.newCustomers}
                onChange={() => handleNotificationChange("newCustomers")}
              />

              <ToggleRow
                title="Order Status Updates"
                description="Receive alerts when an order status changes."
                checked={settings.notifications.orderStatus}
                onChange={() => handleNotificationChange("orderStatus")}
              />
            </div>
          </section>

          {/* ADMIN ACCOUNT */}
          <section className="overflow-hidden rounded-2xl border border-[#eee8df] bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-[#f0ebe4] p-5">
              <div className="rounded-xl bg-[#f7efe2] p-3 text-[#a87936]">
                <ShieldCheck size={21} />
              </div>
              <div>
                <h2 className="font-bold text-[#382d25]">Admin Account</h2>
                <p className="mt-1 text-xs text-[#948a80]">
                  Admin information for this dashboard
                </p>
              </div>
            </div>

            <div className="space-y-5 p-5">
              <SettingsField
                label="Administrator Name"
                name="adminName"
                value={settings.adminName}
                onChange={handleChange}
                placeholder="Enter admin name"
                icon={Users}
              />

              <SettingsField
                label="Administrator Email"
                name="adminEmail"
                value={settings.adminEmail}
                onChange={handleChange}
                placeholder="Enter admin email"
                type="email"
                icon={Mail}
              />

              <div className="rounded-xl border border-[#eee4d5] bg-[#faf7f1] p-4">
                <div className="flex items-start gap-3">
                  <CreditCard size={19} className="mt-0.5 text-[#a87936]" />
                  <div>
                    <h4 className="text-sm font-semibold text-[#51463c]">
                      Account Security
                    </h4>
                    <p className="mt-1 text-xs leading-5 text-[#8a8178]">
                      Password changes and account security should be handled
                      through a secure backend authentication endpoint.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* BOTTOM SAVE BUTTON */}
        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-[#a87936] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8f642c]"
          >
            <Save size={17} />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
