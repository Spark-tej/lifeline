import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api";

export default function VerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || localStorage.getItem("lifelink_pending_verify_email") || "");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await api.post("/auth/verify-otp", { email, otp });
      localStorage.removeItem("lifelink_pending_verify_email");
      setMessage("Account verified successfully. You can now log in.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await api.post("/auth/resend-otp", { email });
      setMessage("A new OTP has been sent.");
      setCountdown(60);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="font-display font-700 text-2xl text-ink">Verify your email</h1>
      <p className="text-gray-500 text-sm mt-1">Enter the 6-digit code sent to {email || "your email"}.</p>

      {message && <div className="mt-4 bg-green-50 text-green-700 text-sm px-4 py-2 rounded-lg">{message}</div>}
      {error && <div className="mt-4 bg-crimson-50 text-crimson-600 text-sm px-4 py-2 rounded-lg">{error}</div>}

      <form onSubmit={handleVerify} className="mt-6 space-y-4">
        <input
          type="text"
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
        />
        <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition disabled:opacity-60">
          {loading ? "Verifying..." : "Verify OTP"}
        </button>
      </form>

      <div className="mt-4 flex items-center justify-between text-sm">
        <button onClick={handleResend} disabled={loading || countdown > 0} className="text-crimson-600 font-medium disabled:opacity-50">
          {countdown > 0 ? `Resend OTP in ${countdown}s` : "Resend OTP"}
        </button>
        <Link to="/login" className="text-gray-500">Back to login</Link>
      </div>
    </div>
  );
}
