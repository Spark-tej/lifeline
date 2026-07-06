import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../api";
import { setCredentials } from "../redux/authSlice";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      };
      const res = await api.post("/auth/login", payload);
      dispatch(setCredentials(res.data));
      navigate("/requests");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="font-display font-700 text-2xl text-ink">Welcome back</h1>
      <p className="text-gray-500 text-sm mt-1">Login to manage your requests.</p>

      {error && (
        <div className="mt-4 bg-crimson-50 text-crimson-600 text-sm px-4 py-2 rounded-lg">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <input
          name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />

        <button
          type="submit" disabled={loading}
          className="w-full py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="mt-5 text-sm text-gray-500">
        <Link to="/forgot-password" className="text-crimson-600 font-medium">Forgot password?</Link>
      </p>
      <p className="mt-2 text-sm text-gray-500">
        Don't have an account? <Link to="/register" className="text-crimson-600 font-medium">Register</Link>
      </p>
    </div>
  );
}
