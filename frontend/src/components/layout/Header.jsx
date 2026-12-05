import { useState, useEffect } from "react";

import {
  Heart,
  Search,
  ShoppingBag,
  UserRound,
  Menu,
  ChevronDown,
  User,
  Package,
  LogOut,
} from "lucide-react";

import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

import { useShop } from "../../context/ShopContext";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { cartCount, wishlist } = useShop();
  const { user, isAuthenticated, logout } = useAuth();

  const [profileOpen, setProfileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Close profile dropdown when route changes
  useEffect(() => {
    setProfileOpen(false);
  }, [location.pathname]);

  // Navigation styling
  const navClass = ({ isActive }) =>
    `transition-colors duration-300 ${
      isActive
        ? "text-[#b08a50] font-semibold"
        : "text-[#49372b] hover:text-[#b08a50]"
    }`;

  // Logout
  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    navigate("/", { replace: true });
  };

  return (
    <header className="site-header relative z-40 w-full">
      {/* ANNOUNCEMENT BAR */}
      <div className="announcement">
        <span>Complimentary shipping on orders above ₹20,000</span>

        <span className="announcement-links">
          <Link to="/my-orders">Track Order</Link>
          <a href="#help">Help</a>
        </span>
      </div>

      {/* MAIN HEADER */}
      <div className="header-main container">
        {/* MOBILE MENU */}
        <button
          type="button"
          className="icon-button mobile-menu shrink-0"
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>

        {/* BRAND LOGO */}
        <Link to="/" className="brand shrink-0" aria-label="D'Tarang home">
          <span className="brand-mark">✺</span>
          <span className="brand-name">D'Tarang</span>
          <span className="brand-subtitle">FINE JEWELLERY</span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="main-nav">
          <NavLink to="/" className={navClass} end>
            Home
          </NavLink>

          <NavLink to="/collections" className={navClass}>
            Collections
          </NavLink>

          <NavLink to="/about" className={navClass}>
            About Us
          </NavLink>

          <Link to="/#offers">Offers</Link>

          <a href="#contact">Contact</a>
        </nav>

        {/* HEADER ACTIONS */}
        <div
          className="header-actions flex shrink-0 items-center justify-end gap-2 sm:gap-3"
          style={{
            flexShrink: 0,
            minWidth: "max-content",
          }}
        >
          {/* SEARCH - HIDDEN ON SMALL MOBILE */}
          <button
            type="button"
            className="icon-button hidden sm:flex shrink-0"
            aria-label="Search"
          >
            <Search size={19} />
          </button>

          {/* ACCOUNT / LOGIN ICON */}
          <div
            className="relative flex shrink-0"
            style={{
              display: "flex",
              flexShrink: 0,
              visibility: "visible",
            }}
          >
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="icon-button flex! visible! opacity-100! shrink-0 items-center justify-center gap-1"
              style={{
                display: "flex",
                visibility: "visible",
                opacity: 1,
                flexShrink: 0,
                width: "36px",
                height: "36px",
              }}
              aria-label="My Account"
              aria-expanded={profileOpen}
              title="My Account"
            >
              <UserRound
                size={21}
                strokeWidth={1.7}
                className="block shrink-0"
              />

              {isAuthenticated && (
                <ChevronDown
                  size={12}
                  className={`shrink-0 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {/* PROFILE DROPDOWN */}
            {profileOpen && (
              <div className="absolute right-0 top-full z-[100 mt-3 w-64 overflow-hidden rounded-xl border border-[#e9dfd0] bg-white shadow-[0_12px_40px_rgba(55,40,25,0.16)]">
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-[#eee7dd] bg-[#faf7f1] px-5 py-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#aa8952]">
                        Welcome
                      </p>

                      <p className="mt-1 truncate font-serif text-lg text-[#49372b]">
                        {user?.name || "Customer"}
                      </p>

                      <p className="mt-1 truncate text-xs text-[#897d70]">
                        {user?.email || ""}
                      </p>
                    </div>

                    <div className="p-2">
                      <Link
                        to="/account"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[#49372b] transition hover:bg-[#f8f4ed] hover:text-[#aa8952]"
                      >
                        <User size={17} />
                        My Account
                      </Link>

                      <Link
                        to="/my-orders"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-[#49372b] transition hover:bg-[#f8f4ed] hover:text-[#aa8952]"
                      >
                        <Package size={17} />
                        My Orders
                      </Link>

                      <div className="my-1 border-t border-[#eee7dd]" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-red-600 transition hover:bg-red-50"
                      >
                        <LogOut size={17} />
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-5">
                    <p className="font-serif text-lg text-[#49372b]">
                      Welcome to D'Tarang
                    </p>

                    <p className="mt-1 text-xs text-[#897d70]">
                      Sign in to manage your account and orders.
                    </p>

                    <Link
                      to="/login"
                      onClick={() => setProfileOpen(false)}
                      className="mt-4 block rounded-lg bg-[#49372b] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#aa8952]"
                    >
                      Login / Register
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* WISHLIST */}
          <Link
            to={isAuthenticated ? "/wishlist" : "/login"}
            className="icon-button relative flex shrink-0"
            aria-label={`Wishlist ${wishlist.length}`}
            title="My Wishlist"
          >
            <Heart
              size={20}
              strokeWidth={1.7}
              className="transition-colors hover:text-[#aa8952]"
            />

            {wishlist.length > 0 && (
              <span className="count-bubble">{wishlist.length}</span>
            )}
          </Link>

          {/* SHOPPING BAG */}
          <Link
            to="/cart"
            className="icon-button bag-link relative flex shrink-0"
            aria-label={`Shopping bag ${cartCount}`}
            title="Shopping Bag"
          >
            <ShoppingBag size={20} strokeWidth={1.7} />

            {cartCount > 0 && <span className="count-bubble">{cartCount}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
