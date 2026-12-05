import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, loading } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });

      const destination = location.state?.from;

      navigate(
        destination
          ? `${destination.pathname}${destination.search || ""}${destination.hash || ""}`
          : "/",
        { replace: true },
      );
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Registration failed.",
      );
    }
  };

  return (
    <section className="container py-16 min-h-[75vh]">
      <div className="max-w-lg mx-auto bg-white border border-[#e9dfd0] p-8 md:p-10 shadow-sm">
        <div className="text-center mb-8">
          <p className="text-[#b08a50] tracking-[0.25em] text-xs uppercase mb-3">
            Join D'Tarang
          </p>

          <h1 className="font-serif text-3xl text-[#49372b]">
            Create Your Account
          </h1>

          <p className="text-sm text-gray-500 mt-3">
            Create an account to explore our exclusive jewellery collection.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            {
              name: "name",
              label: "Full Name",
              type: "text",
              placeholder: "Enter your full name",
            },
            {
              name: "email",
              label: "Email Address",
              type: "email",
              placeholder: "Enter your email",
            },
            {
              name: "phone",
              label: "Mobile Number",
              type: "tel",
              placeholder: "Enter your mobile number",
            },
            {
              name: "password",
              label: "Password",
              type: "password",
              placeholder: "Minimum 8 characters",
            },
            {
              name: "confirmPassword",
              label: "Confirm Password",
              type: "password",
              placeholder: "Re-enter your password",
            },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm mb-2 text-[#49372b]">
                {field.label}
              </label>

              <input
                type={field.type}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className="w-full border border-[#ded3c3] p-3 outline-none focus:border-[#aa8952] text-sm"
                required
              />
            </div>
          ))}

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#49372b] hover:bg-[#aa8952] text-white py-3 uppercase tracking-widest text-sm transition disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <div className="text-center mt-7 text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            state={location.state}
            className="text-[#aa8952] font-semibold hover:underline"
          >
            Sign In
          </Link>
        </div>
      </div>
    </section>
  );
}
