import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      await login(email.trim(), password);

      const redirectTo = location.state?.from?.pathname || "/";
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to sign in. Please check your details.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#f7f3ed] px-4 py-8 sm:px-8 lg:px-12">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-2xl bg-white shadow-[0_20px_70px_rgba(65,45,25,0.12)] lg:grid-cols-2">
        {/* LEFT BRAND PANEL */}
        <section className="relative flex min-h-[340px] flex-col justify-between overflow-hidden bg-[#49372b] px-8 py-10 text-[#fffaf2] sm:px-12 sm:py-14 lg:min-h-[680px] lg:px-16">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#c6a66d]/30" />
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-[#c6a66d]/20" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full border border-[#c6a66d]/20" />

          <Link
            to="/"
            className="relative z-10 inline-flex w-fit flex-col items-center"
          >
            <span className="text-4xl leading-none text-[#d6b77e]">✺</span>
            <span className="mt-2 font-serif text-4xl tracking-wide">
              D'Tarang
            </span>
            <span className="mt-1 text-[10px] tracking-[0.45em] text-[#d6b77e]">
              FINE JEWELLERY
            </span>
          </Link>

          <div className="relative z-10 my-12 max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#d6b77e]/40 px-4 py-2 text-xs tracking-[0.2em] text-[#e7d2ac]">
              <Sparkles size={15} />
              THE ART OF ELEGANCE
            </div>

            <h1 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
              Every piece tells a beautiful story.
            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#e7ded2] sm:text-base">
              Discover timeless jewellery crafted to celebrate your
              individuality. Welcome to the world of D'Tarang.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-[#ffffff]/15 pt-6 text-xs text-[#e7ded2]">
            <span className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-[#d6b77e]" />
              Trusted quality
            </span>
            <span className="flex items-center gap-2">
              <Truck size={17} className="text-[#d6b77e]" />
              Secure delivery
            </span>
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="flex items-center justify-center bg-[#fffdf9] px-6 py-12 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <div className="mb-10">
              <p className="text-xs font-semibold tracking-[0.28em] text-[#aa8952]">
                YOUR D'TARANG ACCOUNT
              </p>

              <h2 className="mt-3 font-serif text-4xl text-[#382d25] sm:text-5xl">
                Welcome Back
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#897d70]">
                Sign in to continue exploring our exclusive collections.
              </p>
            </div>

            {/* LOGIN / REGISTER TABS */}
            <div className="mb-8 grid grid-cols-2 border-b border-[#e8dfd3]">
              <div className="border-b-2 border-[#aa8952] py-3 text-center text-sm font-semibold text-[#49372b]">
                Sign In
              </div>

              <Link
                to="/register"
                className="py-3 text-center text-sm text-[#9b9084] transition hover:text-[#aa8952]"
              >
                Create Account
              </Link>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="dt-email"
                  className="mb-2 block text-sm font-medium text-[#49372b]"
                >
                  Email Address
                </label>

                <div className="flex items-center rounded-lg border border-[#e5dbce] bg-white transition focus-within:border-[#aa8952] focus-within:ring-2 focus-within:ring-[#aa8952]/15">
                  <Mail className="ml-4 shrink-0 text-[#aa8952]" size={19} />

                  <input
                    id="dt-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                    className="w-full rounded-lg bg-transparent px-4 py-4 text-sm text-[#382d25] outline-none placeholder:text-[#b5aa9e]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="dt-password"
                  className="mb-2 block text-sm font-medium text-[#49372b]"
                >
                  Password
                </label>

                <div className="flex items-center rounded-lg border border-[#e5dbce] bg-white transition focus-within:border-[#aa8952] focus-within:ring-2 focus-within:ring-[#aa8952]/15">
                  <LockKeyhole
                    className="ml-4 shrink-0 text-[#aa8952]"
                    size={19}
                  />

                  <input
                    id="dt-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="w-full bg-transparent px-4 py-4 text-sm text-[#382d25] outline-none placeholder:text-[#b5aa9e]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="mr-4 text-[#9b8d7e] transition hover:text-[#aa8952]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#49372b] px-6 py-4 text-sm font-semibold tracking-wide text-white transition duration-300 hover:bg-[#aa8952] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "SIGN IN"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-[#897d70]">
              New to D'Tarang?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#aa8952] underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>

            <div className="mt-10 border-t border-[#eee7dd] pt-6 text-center">
              <Link
                to="/"
                className="text-xs tracking-wide text-[#897d70] transition hover:text-[#aa8952]"
              >
                ← CONTINUE SHOPPING
              </Link>

              <p className="mt-6 font-serif text-sm tracking-widest text-[#aa8952]">
                ✺ D'TARANG FINE JEWELLERY ✺
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
