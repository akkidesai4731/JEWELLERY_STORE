import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Tags,
  PlusCircle,
  Users,
  ShoppingBag,
  LogOut,
  Gem,
  X,
} from "lucide-react";

export default function Sidebar({ isOpen = false, onClose = () => {} }) {
  const navigate = useNavigate();

  // ==========================================
  // LOGOUT
  // ==========================================

  const logout = () => {
    localStorage.removeItem("dtarang_admin_token");
    localStorage.removeItem("dtarang_admin_user");

    onClose();
    navigate("/login", { replace: true });
  };

  // ==========================================
  // SIDEBAR MENU ITEMS
  // ==========================================

  const links = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Products",
      path: "/products",
      icon: Package,
    },
    {
      label: "Categories",
      path: "/categories",
      icon: Tags,
    },
    {
      label: "Add Product",
      path: "/add-product",
      icon: PlusCircle,
    },
    {
      label: "Orders",
      path: "/orders",
      icon: ShoppingBag,
    },
    {
      label: "Customers",
      path: "/customers",
      icon: Users,
    },
  ];

  return (
    <>
      {/* ======================================
          MOBILE BACKDROP
      ====================================== */}

      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-55 bg-black/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      {/* ======================================
          SIDEBAR
      ====================================== */}

      <aside
        className={`
          fixed left-0 top-0 z-60
          flex h-dvh w-60 flex-col
          bg-[#211c18] text-white shadow-xl
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* LOGO */}
        <div className="relative flex h-24 shrink-0 items-center justify-center gap-3 border-b border-white/10">
          <Gem size={32} className="text-[#d9a34a]" />

          <div>
            <h2 className="font-serif text-2xl tracking-wider text-[#d9a34a]">
              D'Tarang
            </h2>

            <span className="text-[10px] tracking-[3px] text-amber-200/70">
              ADMIN PANEL
            </span>
          </div>

          {/* MOBILE CLOSE BUTTON */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-gray-300 transition hover:bg-white/10 md:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* MENU HEADING */}
        <p className="px-6 pb-2 pt-6 text-[10px] font-semibold tracking-[2px] text-gray-400">
          MAIN MENU
        </p>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-3">
          {links.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-[#a66e2b] font-semibold text-white shadow-md"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* LOGOUT */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-gray-300 transition-all duration-200 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
