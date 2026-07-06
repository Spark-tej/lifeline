import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function ForgotPassword() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email: email.trim().toLowerCase() });
      setMessage(res.data.message || "OTP sent to your email.");
      if (res.data.otp) {
        setOtp(res.data.otp);
        setMessage(`${res.data.message || "OTP sent to your email."} Dev OTP: ${res.data.otp}`);
      }
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await api.post("/auth/verify-forgot-otp", { email: email.trim().toLowerCase(), otp });
      setMessage("OTP verified. Set a new password.");
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      await api.post("/auth/reset-password", { email: email.trim().toLowerCase(), otp, password, confirmPassword: password });
      setMessage("Password reset successfully. You can now log in.");
      setStep(4);
    } catch (err) {
      setError(err.response?.data?.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <h1 className="font-display font-700 text-2xl text-ink">Reset your password</h1>
      <p className="text-gray-500 text-sm mt-1">We’ll guide you through a secure recovery flow.</p>

      {message && <div className="mt-4 bg-green-50 text-green-700 text-sm px-4 py-2 rounded-lg">{message}</div>}
      {error && <div className="mt-4 bg-crimson-50 text-crimson-600 text-sm px-4 py-2 rounded-lg">{error}</div>}

      {step === 1 && (
        <form onSubmit={sendOtp} className="mt-6 space-y-4">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          />
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition disabled:opacity-60">
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verifyOtp} className="mt-6 space-y-4">
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          />
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition disabled:opacity-60">
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={resetPassword} className="mt-6 space-y-4">
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-crimson-500"
          />
          <button type="submit" disabled={loading} className="w-full py-2.5 rounded-lg bg-crimson-500 text-white font-medium hover:bg-crimson-600 transition disabled:opacity-60">
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      )}

      <p className="mt-5 text-sm text-gray-500">
        Back to <Link to="/login" className="text-crimson-600 font-medium">Login</Link>
      </p>
    </div>
  );
}
