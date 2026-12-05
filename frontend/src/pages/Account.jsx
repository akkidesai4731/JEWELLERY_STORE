import { Link } from "react-router-dom";
import { UserRound, Mail, Phone, Package, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Account() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = "/";
  };

  return (
    <section className="min-h-[75vh] bg-[#faf8f3] px-4 py-14 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs uppercase tracking-[0.25em] text-[#aa8952]">
          D'Tarang Customer Account
        </p>

        <h1 className="mt-2 font-serif text-4xl text-[#49372b]">My Account</h1>

        <p className="mt-3 text-sm text-[#897d70]">
          Manage your personal details and view your jewellery orders.
        </p>

        <div className="mt-10 grid gap-7 md:grid-cols-[1fr_300px]">
          {/* PROFILE DETAILS */}
          <div className="rounded-xl border border-[#e9dfd0] bg-white p-6 sm:p-9">
            <div className="flex items-center gap-4 border-b border-[#eee7dd] pb-6">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3ecdf] text-[#aa8952]">
                <UserRound size={27} />
              </div>

              <div>
                <h2 className="font-serif text-2xl text-[#49372b]">
                  {user?.name || "Customer"}
                </h2>
                <p className="mt-1 text-sm text-[#897d70]">Customer Account</p>
              </div>
            </div>

            <h3 className="mb-6 mt-7 text-sm font-semibold uppercase tracking-wider text-[#aa8952]">
              Personal Information
            </h3>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <UserRound className="mt-1 text-[#aa8952]" size={19} />
                <div>
                  <p className="text-xs text-[#897d70]">Full Name</p>
                  <p className="mt-1 text-sm font-medium text-[#49372b]">
                    {user?.name || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="mt-1 text-[#aa8952]" size={19} />
                <div>
                  <p className="text-xs text-[#897d70]">Email Address</p>
                  <p className="mt-1 text-sm font-medium text-[#49372b]">
                    {user?.email || "Not available"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Phone className="mt-1 text-[#aa8952]" size={19} />
                <div>
                  <p className="text-xs text-[#897d70]">Phone Number</p>
                  <p className="mt-1 text-sm font-medium text-[#49372b]">
                    {user?.phone || "Not added"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ACCOUNT ACTIONS */}
          <aside className="h-fit rounded-xl border border-[#e9dfd0] bg-white p-6">
            <h3 className="font-serif text-xl text-[#49372b]">Account Menu</h3>

            <div className="mt-5 space-y-3">
              <Link
                to="/my-orders"
                className="flex items-center gap-3 rounded-lg bg-[#f8f5ef] px-4 py-4 text-sm text-[#49372b] transition hover:bg-[#eee5d6]"
              >
                <Package size={19} className="text-[#aa8952]" />
                My Orders
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-4 py-4 text-left text-sm text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={19} />
                Logout
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
