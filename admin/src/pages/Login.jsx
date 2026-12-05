import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Gem, LockKeyhole, Mail } from "lucide-react";
import api from "../api/axios";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/auth/login", form);
      const result = response.data;

      const token = result.token || result.data?.token;
      const user = result.user || result.data?.user;

      if (!token || !user) {
        throw new Error("Login response is missing token or user details.");
      }

      if (user.role !== "admin") {
        throw new Error("You do not have admin access.");
      }

      localStorage.setItem("dtarang_admin_token", token);
      localStorage.setItem("dtarang_admin_user", JSON.stringify(user));

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-mark">
          <Gem size={30} />
        </div>

        <h1>D'Tarang</h1>
        <p className="login-subtitle">Jewellery Administration</p>

        <form onSubmit={handleSubmit}>
          <label>Email Address</label>
          <div className="input-with-icon">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Enter admin email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <label>Password</label>
          <div className="input-with-icon">
            <LockKeyhole size={18} />
            <input
              type="password"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button className="primary-button login-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="login-footer">D'Tarang Jewellery Management System</p>
      </div>
    </div>
  );
}
