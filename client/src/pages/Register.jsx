import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    bloodGroup: "O+",
    phone: "",
    city: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/register", form);
      localStorage.setItem("lifelink_pending_verify_email", form.email);
      navigate("/verify-otp", { state: { email: form.email } });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="font-display font-700 text-2xl text-ink">Create your account</h1>
      <p className="text-gray-500 text-sm mt-1">Join LifeLink as a donor and requester.</p>

      {error && (
        <div className="mt-4 bg-crimson-50 text-crimson-600 text-sm px-4 py-2 rounded-lg">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input
          name="name" placeholder="Full name" value={form.name} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <input
          name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <input
          name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <input
          name="confirmPassword" type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <div className="flex gap-3">
          <select
            name="bloodGroup" value={form.bloodGroup} onChange={handleChange}
            className="w-1/2 px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          >
            {bloodGroups.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
          </select>
          <input
            name="phone" placeholder="Phone number" value={form.phone} onChange={handleChange} required
            className="w-1/2 px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          />
        </div>
        <input
          name="city" placeholder="City" value={form.city} onChange={handleChange} required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />

        <button
          type="submit" disabled={loading}
          className="w-full py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="mt-5 text-sm text-gray-500">
        Already have an account? <Link to="/login" className="text-crimson-600 font-medium">Login</Link>
      </p>
    </div>
  );
}
