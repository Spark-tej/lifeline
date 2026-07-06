import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import sendEmail from "../sendEmail.js";
import { generateOtp, isOtpExpired, isStrongPassword, sanitizeInput } from "../utils/authUtils.js";

const router = express.Router();

const createAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "15m",
  });

const createRefreshToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  });

const setRefreshTokenCookie = (res, refreshToken) => {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearRefreshTokenCookie = (res) => {
  res.clearCookie("refreshToken", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
};

export const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.userRole || !roles.includes(req.userRole)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

router.post("/register", async (req, res) => {
  try {
    const fullName = sanitizeInput(req.body.fullName || req.body.name);
    const email = sanitizeInput(req.body.email || "").toLowerCase();
    const phone = sanitizeInput(req.body.phone || req.body.mobile || "");
    const bloodGroup = sanitizeInput(req.body.bloodGroup || "");
    const city = sanitizeInput(req.body.city || "");
    const password = sanitizeInput(req.body.password || "");
    const confirmPassword = sanitizeInput(req.body.confirmPassword || "");

    if (!fullName || !email || !phone || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol" });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { mobile: phone }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ message: "Email or mobile already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const user = await User.create({
      fullName,
      name: fullName,
      email,
      mobile: phone,
      phone,
      bloodGroup: bloodGroup || undefined,
      city: city || undefined,
      password: hashedPassword,
      otp,
      otpExpiry,
      isVerified: false,
      resendCount: 0,
    });

    await sendEmail(
      user.email,
      "Verify your LifeLink account",
      `<h2>Hi ${user.fullName}</h2><p>Your OTP is <strong>${otp}</strong>. It expires in 5 minutes.</p>`
    );

    res.status(201).json({
      message: "Registration successful. Please verify your email with the OTP sent to you.",
      email: user.email,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email || "").toLowerCase();
    const otp = sanitizeInput(req.body.otp || "");

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "Account already verified" });
    if (user.otpAttempts >= 5) return res.status(400).json({ message: "Too many failed attempts. Request a new OTP" });
    if (isOtpExpired(user.otpExpiry)) return res.status(400).json({ message: "OTP expired. Request a new one" });
    if (user.otp !== otp) {
      user.otpAttempts += 1;
      await user.save();
      return res.status(400).json({ message: "Invalid OTP" });
    }

    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
    user.otpAttempts = 0;
    user.resendCount = 0;
    await user.save();

    res.json({ message: "Account verified successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/resend-otp", async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email || "").toLowerCase();
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified) return res.status(400).json({ message: "Account already verified" });
    if (user.resendCount >= 3) return res.status(400).json({ message: "Maximum OTP resend limit reached" });

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    user.resendCount += 1;
    await user.save();

    await sendEmail(
      user.email,
      "New LifeLink OTP",
      `<h2>Hi ${user.fullName}</h2><p>Your new OTP is <strong>${otp}</strong>. It expires in 5 minutes.</p>`
    );

    const response = { message: "A new OTP has been sent" };
    if (process.env.NODE_ENV !== "production") {
      response.otp = otp;
    }
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email || "").toLowerCase();
    const password = sanitizeInput(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const lockUntil = user.accountLockedUntil ? new Date(user.accountLockedUntil) : null;
    if (lockUntil && lockUntil > new Date()) {
      return res.status(403).json({ message: "Account temporarily locked. Try again later" });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: "Please verify your email before logging in" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      user.loginAttempts += 1;
      if (user.loginAttempts >= 5) {
        user.accountLockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await user.save();
      return res.status(401).json({ message: "Invalid credentials" });
    }

    user.loginAttempts = 0;
    user.accountLockedUntil = null;
    user.lastLogin = new Date();
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();

    setRefreshTokenCookie(res, refreshToken);

    res.json({
      token: accessToken,
      refreshToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        name: user.fullName,
        email: user.email,
        mobile: user.mobile,
        phone: user.phone,
        bloodGroup: user.bloodGroup,
        city: user.city,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/logout", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    clearRefreshTokenCookie(res);
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/logout-all", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    clearRefreshTokenCookie(res);
    res.json({ message: "Logged out from all devices" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/refresh-token", async (req, res) => {
  try {
    const refreshToken = req.body.refreshToken || req.headers["x-refresh-token"] || (req.headers.cookie || "").split("refreshToken=")[1]?.split(";")[0];
    if (!refreshToken) return res.status(401).json({ message: "Refresh token required" });

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const accessToken = createAccessToken(user);
    const newRefreshToken = createRefreshToken(user);
    user.refreshToken = newRefreshToken;
    await user.save();
    setRefreshTokenCookie(res, newRefreshToken);

    res.json({ token: accessToken, refreshToken: newRefreshToken, user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role } });
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired refresh token" });
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email || "").toLowerCase();
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "No account found with that email" });

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
    user.otpAttempts = 0;
    await user.save();

    await sendEmail(
      user.email,
      "LifeLink password reset OTP",
      `<h2>Password reset requested</h2><p>Your OTP is <strong>${otp}</strong>. It expires in 5 minutes.</p>`
    );

    const response = { message: "OTP sent to your email" };
    if (process.env.NODE_ENV !== "production") {
      response.otp = otp;
    }
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/verify-forgot-otp", async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email || "").toLowerCase();
    const otp = sanitizeInput(req.body.otp || "");
    if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required" });

    const user = await User.findOne({ email });
    if (!user || !user.otp || !user.otpExpiry) return res.status(400).json({ message: "Invalid OTP request" });
    if (isOtpExpired(user.otpExpiry)) return res.status(400).json({ message: "OTP expired. Request a new one" });
    if (user.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });

    res.json({ message: "OTP verified successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const email = sanitizeInput(req.body.email || "").toLowerCase();
    const otp = sanitizeInput(req.body.otp || "");
    const password = sanitizeInput(req.body.password || "");
    const confirmPassword = sanitizeInput(req.body.confirmPassword || "");

    if (!email || !otp || !password || !confirmPassword) {
      return res.status(400).json({ message: "Email, OTP, and password are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.otp || !user.otpExpiry) return res.status(400).json({ message: "Invalid OTP request" });
    if (isOtpExpired(user.otpExpiry)) return res.status(400).json({ message: "OTP expired. Request a new one" });
    if (user.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });

    user.password = await bcrypt.hash(password, 10);
    user.otp = null;
    user.otpExpiry = null;
    user.otpAttempts = 0;
    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post("/change-password", verifyToken, async (req, res) => {
  try {
    const currentPassword = sanitizeInput(req.body.currentPassword || "");
    const newPassword = sanitizeInput(req.body.newPassword || "");
    const confirmPassword = sanitizeInput(req.body.confirmPassword || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "All password fields are required" });
    }
    if (newPassword !== confirmPassword) return res.status(400).json({ message: "Passwords do not match" });
    if (!isStrongPassword(newPassword)) return res.status(400).json({ message: "Password must be at least 8 characters and include uppercase, lowercase, number, and symbol" });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password -refreshToken");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
