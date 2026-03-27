"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import Link from "next/link";
import {
  Mail,
  Lock,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";

// Theme values to match your website
const THEME = {
  bgMain: "bg-gradient-to-br from-[#021023] via-[#243d63] to-[#1D2332]",
  card: "bg-white bg-opacity-90 shadow-xl rounded-3xl backdrop-blur-md border border-[#334155]",
  accent: "text-[#1FA37B] bg-[#d6faf4]",
  accentIcon: "bg-gradient-to-tl from-[#1FA37B] to-[#45e2b2]",
  button: "bg-gradient-to-r from-[#11998e] to-[#38ef7d]",
  buttonHover: "hover:shadow-green-200/40",
  focus: "focus:ring-2 focus:ring-[#1FA37B]",
  border: "border-gray-300",
  alertDanger: "bg-red-100 border-l-4 border-red-600",
  alertSuccess: "bg-emerald-50 border-l-4 border-[#1FA37B]",
};

const ForgotPassword = () => {
  // STATE MANAGEMENT
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Loading & Error States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timer, setTimer] = useState(0);

  // SEND OTP FUNCTION
  const sendOtpToEmail = async (emailToUse) => {
    setError("");
    setSuccess("");
    if (!emailToUse || !emailToUse.trim()) {
      setError("Email address is required");
      return false;
    }
    if (!emailToUse.includes("@")) {
      setError("Please enter a valid email address");
      return false;
    }
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/send-otp`,
        null,
        {
          params: { email: emailToUse },
          headers: { Accept: "application/json" },
        }
      );
      setSuccess(response.data.message || "OTP sent successfully!");
      setStep(2);
      setTimer(300);
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return true;
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Failed to send OTP. Please check if the email exists and try again.";
      setError(errorMsg);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // CHECK IF USER IS LOGGED IN
  useEffect(() => {
    const checkAuthAndFetchEmail = async () => {
      setIsCheckingAuth(true);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("access_token") ||
              localStorage.getItem("authToken")
            : null;
        if (token) {
          try {
            const response = await axios.get(
              `${process.env.NEXT_PUBLIC_BACKEND_URL}/profile/me`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: "application/json",
                },
              }
            );
            if (response.data && response.data.email) {
              setEmail(response.data.email);
              setIsLoggedIn(true);
              await sendOtpToEmail(response.data.email);
            } else {
              setIsLoggedIn(false);
            }
          } catch (err) {
            setIsLoggedIn(false);
            if (typeof window !== "undefined") {
              localStorage.removeItem("access_token");
              localStorage.removeItem("authToken");
            }
          }
        } else {
          setIsLoggedIn(false);
        }
      } catch (err) {
        setIsLoggedIn(false);
      } finally {
        setIsCheckingAuth(false);
      }
    };
    checkAuthAndFetchEmail();
    // eslint-disable-next-line
  }, []);

  // STEP 1: SEND OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    await sendOtpToEmail(email);
  };

  // STEP 2: VERIFY OTP & RESET PASSWORD
  const handleVerifyOtpAndReset = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!otp.trim()) {
      setError("Please enter the OTP sent to your email");
      return;
    }
    if (otp.length !== 6) {
      setError("OTP must be 6 digits");
      return;
    }
    if (!newPassword.trim()) {
      setError("Please enter a new password");
      return;
    }
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/verify-otp-and-reset`,
        null,
        {
          params: {
            email,
            otp,
            new_password: newPassword,
          },
          headers: { Accept: "application/json" },
        }
      );
      setSuccess(
        response.data.message || "Password reset successfully! Redirecting..."
      );
      setStep(3);
      setTimeout(() => {
        if (isLoggedIn) {
          const token =
            typeof window !== "undefined"
              ? localStorage.getItem("access_token") ||
                localStorage.getItem("authToken")
              : null;
          if (token) {
            try {
              const userData =
                typeof window !== "undefined"
                  ? localStorage.getItem("user_data")
                  : null;
              if (userData) {
                const user = JSON.parse(userData);
                const role = user.role?.toLowerCase();
                if (role === "admin") {
                  window.location.href = "/admin/dashboard";
                } else if (role === "teacher") {
                  window.location.href = "/teacher/dashboard";
                } else if (role === "student") {
                  window.location.href = "/student/dashboard";
                } else {
                  window.location.href = "/login";
                }
              } else {
                window.location.href = "/login";
              }
            } catch (err) {
              window.location.href = "/login";
            }
          } else {
            window.location.href = "/login";
          }
        } else {
          window.location.href = "/login";
        }
      }, 2000);
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Failed to reset password. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // HELPER FUNCTIONS
  const handleResendOtp = async () => {
    if (timer > 0) return;
    setError("");
    setSuccess("");
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/send-otp`,
        null,
        {
          params: { email },
          headers: { Accept: "application/json" },
        }
      );
      setSuccess(response.data.message || "New OTP sent successfully!");
      setTimer(300);
      const interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Failed to resend OTP. Please try again.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleBackStep = () => {
    setError("");
    setSuccess("");
    setStep(step - 1);
    if (step === 2) {
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setTimer(0);
    }
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // ========== STEP 1: EMAIL ENTRY ==========
  if (step === 1) {
    // Unique: Include branding (logo+gradient ring) and animated highlight, new style
    if (isCheckingAuth) {
      return (
        <div className={`${THEME.bgMain} min-h-screen flex items-center justify-center px-4 py-8`}>
          <div className="w-full max-w-md">
            <div className={`${THEME.card} p-10 text-center`}>
              <Loader2 className="w-8 h-8 animate-spin text-[#1FA37B] mx-auto mb-4" />
              <p className="text-zinc-700">Checking authentication...</p>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className={`${THEME.bgMain} min-h-screen flex items-center justify-center px-4 py-8 font-sans`}>
        <div className="w-full max-w-md">
          {/* Card */}
          <div className={`${THEME.card} p-10 relative overflow-hidden`}>
            {/* Brand Animation Top-Right */}
            <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-gradient-to-br from-[#1FA37B]/50 via-[#11998e]/30 to-[#38ef7d]/0 blur-3xl pointer-events-none animate-pulse-slow" />
            {/* Logo/Icon with ring */}
            <div className="flex justify-center mb-6 relative z-10">
              <div className="relative">
                <div className="bg-white rounded-full p-2 border-4 border-[#d6faf4] shadow-md">
                  <span className="bg-gradient-to-br from-[#1FA37B] to-[#38ef7d] p-4 rounded-full flex items-center justify-center">
                    <Mail className="w-8 h-8 text-white drop-shadow-lg" />
                  </span>
                </div>
                {/* Floating animation ring */}
                <span className="absolute -inset-1 animate-pulse-slow pointer-events-none rounded-full border-2 border-[#1FA37B]/60 blur-md" />
              </div>
            </div>
            {/* Title */}
            <h1 className="text-[2.2rem] font-bold text-center text-[#101d15] mb-2 tracking-tight drop-shadow-sm">
              {isLoggedIn ? "Change Password" : "Forgot Password?"}
            </h1>
            <p className="text-center text-zinc-600 mb-8 text-base font-medium">
              {isLoggedIn
                ? (
                  <>
                    <span className="text-[#1FA37B] font-semibold">{email}</span>
                    <span>{" will receive an OTP to verify you."}</span>
                  </>
                )
                : (
                  <>
                    Enter your <b className="text-[#1FA37B]">registered email</b> to receive an OTP link to reset your password.
                  </>
                )
              }
            </p>
            {/* Error Alert */}
            {error && (
              <div className={`${THEME.alertDanger} p-4 mb-6 rounded-md`}>
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-900 text-sm">{error}</p>
                </div>
              </div>
            )}
            {/* Success Alert */}
            {success && (
              <div className={`${THEME.alertSuccess} p-4 mb-6 rounded-md`}>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#1FA37B] flex-shrink-0 mt-0.5" />
                  <p className="text-emerald-800 text-sm">{success}</p>
                </div>
              </div>
            )}
            {/* Form */}
            <form onSubmit={handleSendOtp} className="space-y-7">
              {/* Email Input */}
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#1FA37B] w-5 h-5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full pl-12 pr-4 py-3 ${THEME.border} rounded-xl ${THEME.focus} focus:border-transparent text-lg bg-[#f9fcfa]`}
                    disabled={loading || isLoggedIn}
                    readOnly={isLoggedIn}
                    autoComplete="email"
                  />
                </div>
                {isLoggedIn && (
                  <p className="text-xs text-zinc-400 mt-1">
                    Using your logged-in account email
                  </p>
                )}
              </div>
              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full ${THEME.button} text-white font-bold py-3 rounded-xl ${THEME.buttonHover} transition disabled:opacity-50 flex items-center justify-center gap-2 text-lg`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  "Send OTP"
                )}
              </button>
            </form>
            {/* Back to Login */}
            {!isLoggedIn && (
              <div className="mt-7 flex items-center justify-center">
                <Link
                  href="/login"
                  className="flex items-center gap-2 text-[#11998e] font-semibold hover:text-[#101d15] transition text-base"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ========== STEP 2: OTP & NEW PASSWORD ==========
  if (step === 2) {
    return (
      <div className={`${THEME.bgMain} min-h-screen flex items-center justify-center px-4 py-8`}>
        <div className="w-full max-w-md">
          {/* Card */}
          <div className={`${THEME.card} p-10 relative overflow-hidden`}>
            {/* Circle deco */}
            <div className="absolute -left-16 -top-16 w-52 h-52 rounded-full bg-gradient-to-br from-[#1FA37B]/30 via-[#38ef7d]/20 to-transparent blur-[70px] animate-pulse-fast" />
            {/* Progress */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#16b585] text-white flex items-center justify-center font-bold text-sm ring-2 ring-[#1FA37B]/30">
                  ✓
                </div>
                <span className="text-xs text-zinc-600">Email Verified</span>
              </div>
              <div className="flex-1 h-1 mx-3 bg-gradient-to-r from-[#11998e] to-[#1FA37B]" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white border border-[#1FA37B] text-[#1FA37B] flex items-center justify-center font-bold text-sm shadow">
                  2
                </div>
                <span className="text-xs text-zinc-600">Reset Password</span>
              </div>
            </div>
            {/* Title */}
            <h1 className="text-3xl font-bold text-center text-[#12191C] mb-2 tracking-tight">
              Verify OTP
            </h1>
            <p className="text-center text-zinc-600 mb-7 text-base font-medium">
              Enter the 6-digit OTP sent to <b className="text-[#1FA37B]">{email}</b>
            </p>
            {/* Error Alert */}
            {error && (
              <div className={`${THEME.alertDanger} p-4 mb-6 rounded-md`}>
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <p className="text-red-900 text-sm">{error}</p>
                </div>
              </div>
            )}
            {/* Success Alert */}
            {success && (
              <div className={`${THEME.alertSuccess} p-4 mb-6 rounded-md`}>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#1FA37B] flex-shrink-0 mt-0.5" />
                  <p className="text-emerald-800 text-sm">{success}</p>
                </div>
              </div>
            )}
            {/* Form */}
            <form onSubmit={handleVerifyOtpAndReset} className="space-y-7">
              {/* OTP Input */}
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">
                  6-Digit OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="000000"
                  maxLength={6}
                  inputMode="numeric"
                  className="w-full px-6 py-3 border-2 border-[#d4f5ef] rounded-xl focus:ring-2 focus:ring-[#1FA37B] focus:border-transparent transition text-center text-2xl font-bold tracking-widest bg-[#f9fcfa] text-[#1FA37B] caret-[#1FA37B]"
                  disabled={loading}
                />
              </div>
              {/* Resend OTP */}
              <div className="flex items-center justify-between text-sm py-2">
                <span className="text-zinc-500">Didn&apos;t receive OTP?</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={timer > 0 || loading}
                  className={`font-semibold transition ${
                    timer > 0
                      ? "text-gray-300 cursor-not-allowed"
                      : "text-[#11998e] hover:underline"
                  }`}
                >
                  {timer > 0 ? `Resend in ${formatTimer(timer)}` : "Resend OTP"}
                </button>
              </div>
              {/* New Password */}
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#1FA37B] w-5 h-5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full pl-12 pr-12 py-3 border-2 border-[#d4f5ef] rounded-xl focus:ring-2 focus:ring-[#1FA37B] focus:border-transparent transition text-[#101d15] bg-[#f9fcfa]"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-[#11998e]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  At least 8 characters required
                </p>
              </div>
              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-zinc-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#1FA37B] w-5 h-5" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="w-full pl-12 pr-12 py-3 border-2 border-[#d4f5ef] rounded-xl focus:ring-2 focus:ring-[#1FA37B] focus:border-transparent transition text-[#101d15] bg-[#f9fcfa]"
                    disabled={loading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-[#11998e]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full ${THEME.button} text-white font-bold py-3 rounded-xl ${THEME.buttonHover} transition disabled:opacity-50 flex items-center justify-center gap-2 text-lg`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Resetting...
                  </>
                ) : (
                  "Reset Password"
                )}
              </button>
            </form>
            {/* Back Button */}
            <button
              onClick={handleBackStep}
              disabled={loading}
              className="w-full mt-4 flex items-center justify-center gap-2 text-[#11998e] font-semibold hover:text-[#101d15] transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ========== STEP 3: SUCCESS ==========
  if (step === 3) {
    let redirectUrl = "/login";
    let buttonText = "Go to Login";
    if (isLoggedIn) {
      try {
        const userData =
          typeof window !== "undefined"
            ? localStorage.getItem("user_data")
            : null;
        if (userData) {
          const user = JSON.parse(userData);
          const role = user.role?.toLowerCase();
          if (role === "admin") {
            redirectUrl = "/admin/dashboard";
            buttonText = "Go to Dashboard";
          } else if (role === "teacher") {
            redirectUrl = "/teacher/dashboard";
            buttonText = "Go to Dashboard";
          } else if (role === "student") {
            redirectUrl = "/student/dashboard";
            buttonText = "Go to Dashboard";
          }
        }
      } catch (err) {}
    }
    return (
      <div className={`${THEME.bgMain} min-h-screen flex items-center justify-center px-4 py-8`}>
        <div className="w-full max-w-md">
          <div className={`${THEME.card} p-10 text-center relative overflow-hidden`}>
            {/* Sucess Deco */}
            <div className="absolute -right-24 top-0 w-64 h-64 bg-gradient-to-br from-[#1FA37B]/30 via-[#38ef7d]/10 to-transparent rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
            {/* Success Icon */}
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-br from-[#16b585] to-[#05ef8d] rounded-full p-6 animate-bounce drop-shadow-lg shadow-lg">
                <CheckCircle className="w-14 h-14 text-white" />
              </div>
            </div>
            {/* Title */}
            <h1 className="text-3xl font-extrabold text-[#0b1e13] mb-2">
              Password {isLoggedIn ? "Changed" : "Reset"}!
            </h1>
            {/* Message */}
            <p className="text-zinc-700 mb-8 font-medium text-base">
              Your password has been <span className="font-bold text-[#1FA37B]">
                {isLoggedIn ? "changed" : "reset"}
              </span> successfully.<br />
              <span>
                {isLoggedIn
                  ? "You'll be redirected to your dashboard in a moment."
                  : "You'll be redirected to the login page in a moment."
                }
              </span>
            </p>
            {/* Redirect Button */}
            <Link
              href={redirectUrl}
              className={`inline-block w-full ${THEME.button} shadow text-white font-bold py-3 rounded-xl ${THEME.buttonHover} transition text-lg`}
            >
              {buttonText}
            </Link>
          </div>
        </div>
      </div>
    );
  }
};

export default ForgotPassword;
