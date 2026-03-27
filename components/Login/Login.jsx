"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("remember_me_email");
    if (saved) setEmail(saved);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !isValidEmail(email)) {
      setError("Enter a valid email");
      setLoading(false);
      return;
    }

    if (!password) {
      setError("Enter password");
      setLoading(false);
      return;
    }

    // 🔥 DEMO LOGIN
    const demoUsers = {
      "teacher@sfs.com": "/teacher/dashboard",
      "studentlive@sfs.com": "/student/dashboard/live",
      "student@sfs.com": "/student/self-paced",
      "admin@sfs.com": "/admin/subadmin",
      "superadmin@sfs.com": "/admin/dashboard"
    };

    if (demoUsers[email] && password === "123456") {
      localStorage.setItem("user_role_demo", email);
      window.location.href = demoUsers[email];
      return;
    }

    setError("Invalid credentials (Use demo credentials below)");
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-blue-100 via-blue-50 to-blue-200">

      {/* LEFT SIDE */}
      <div className="hidden lg:flex flex-1 items-center justify-center px-12">
        <div className="max-w-lg">
          <h1 className="text-5xl font-bold mb-6 leading-tight">
            Welcome to <br />
            <span className="text-blue-600">SFS-LMS</span>
          </h1>

          <p className="text-gray-600 text-lg mb-8">
            A modern learning platform designed for teachers, students, and admins.
            Manage live classes, self-paced courses, and track performance — all in one place.
          </p>

          <div className="space-y-4">
            {[
              "Teacher & Student Dashboards",
              "Analytics & Performance Tracking",
              "Admin & Super Admin Control"
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-600 rounded-full" />
                <span className="text-gray-700">{text}</span>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-3 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">5+</div>
              <div className="text-sm text-gray-600">Roles</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">100+</div>
              <div className="text-sm text-gray-600">Courses</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">99%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md bg-white/80 backdrop-blur-lg border border-blue-100 p-8 rounded-2xl shadow-2xl">

          <h2 className="text-2xl font-bold text-center mb-2">Sign In</h2>
          <p className="text-center text-sm text-gray-500 mb-6">
            Access your SFS-LMS dashboard
          </p>

          {/* EMAIL */}
          <input
            className="w-full p-3 border border-gray-200 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {/* PASSWORD */}
          <div className="relative mb-3">
            <input
              type={showPassword ? "text" : "password"}
              className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              className="absolute right-3 top-3 text-gray-500"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
            </button>
          </div>

          {error && (
            <div className="text-red-500 text-sm mb-3">{error}</div>
          )}

          {/* DEMO USERS */}
          <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-xs mb-4">
            <b className="text-blue-700">Demo Credentials:</b>
            <p>Teacher: teacher@sfs.com / 123456</p>
            <p>Student Live: studentlive@sfs.com / 123456</p>
            <p>Student Self: student@sfs.com / 123456</p>
            <p>Admin: admin@sfs.com / 123456</p>
            <p>Super Admin: superadmin@sfs.com / 123456</p>
          </div>

          {/* BUTTON */}
          <button
            onClick={handleLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <div className="text-center mt-4 text-sm">
            <span>Don't have an account? </span>
            <a href="/signup" className="text-blue-600 font-semibold">
              Sign Up
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}