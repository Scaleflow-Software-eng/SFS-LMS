"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_BACKEND_URL || "";
const FALLBACK_PRICE = 40000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const safeParseJson = async (response) => {
  if (!response) return {};
  try {
    return await response.json();
  } catch {
    try {
      const text = await response.text();
      return text || {};
    } catch {
      return {};
    }
  }
};

const getDateFrom = (obj, fields) => {
  for (const field of fields) {
    if (obj[field]) {
      try {
        const d = new Date(obj[field]);
        if (!isNaN(d.getTime())) return d;
      } catch (e) {}
    }
  }
  return null;
};

const getEnrollmentDate = (e) =>
  getDateFrom(e, ["enrolled_at", "enroll_date", "created_at", "createdAt", "date_joined", "joined_at"]);

const getLoginDate = (u) =>
  getDateFrom(u, ["last_login", "lastLogin", "last_login_at", "lastLoginAt"]);

// Fallback data when API fails or returns empty
const FALLBACK_REVENUE_DATA = [
  { name: "Jan", revenue: 11000 },
  { name: "Feb", revenue: 12456 },
  { name: "Mar", revenue: 10500 },
  { name: "Apr", revenue: 13300 },
  { name: "May", revenue: 12500 },
  { name: "Jun", revenue: 15300 },
  { name: "Jul", revenue: 14000 },
];
const FALLBACK_USAGE_DATA = [
  { name: "Jan", activeUsers: 4000, courseCompletions: 1800 },
  { name: "Feb", activeUsers: 5678, courseCompletions: 2100 },
  { name: "Mar", activeUsers: 5200, courseCompletions: 2345 },
  { name: "Apr", activeUsers: 5800, courseCompletions: 2200 },
  { name: "May", activeUsers: 5500, courseCompletions: 2400 },
  { name: "Jun", activeUsers: 6200, courseCompletions: 2600 },
  { name: "Jul", activeUsers: 6000, courseCompletions: 2500 },
];
const FALLBACK_ENGAGEMENT_DATA = [
  { name: "Jan", duration: 35 },
  { name: "Feb", duration: 45 },
  { name: "Mar", duration: 42 },
  { name: "Apr", duration: 50 },
  { name: "May", duration: 40 },
  { name: "Jun", duration: 48 },
  { name: "Jul", duration: 46 },
];
const FALLBACK_SUMMARY = {
  revenue: 12345,
  revenueDiff: 0.12,
  activeUsers: 5678,
  usersDiff: 0.08,
  courseCompletions: 2345,
  completionsDiff: 0.05,
  avgSession: 45,
  avgDiff: 0.1,
};

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [revenueData, setRevenueData] = useState([]);
  const [usageData, setUsageData] = useState([]);
  const [engagementData, setEngagementData] = useState([]);
  const [summary, setSummary] = useState({
    revenue: 0,
    revenueDiff: 0,
    activeUsers: 0,
    usersDiff: 0,
    courseCompletions: 0,
    completionsDiff: 0,
    avgSession: 0,
    avgDiff: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);
  const retryCountRef = useRef(0);

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      setError("");
      setUsingFallback(false);

      if (!API_BASE) {
        setRevenueData(FALLBACK_REVENUE_DATA);
        setUsageData(FALLBACK_USAGE_DATA);
        setEngagementData(FALLBACK_ENGAGEMENT_DATA);
        setSummary(FALLBACK_SUMMARY);
        setUsingFallback(true);
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token. Please log in again.");
        setRevenueData(FALLBACK_REVENUE_DATA);
        setUsageData(FALLBACK_USAGE_DATA);
        setEngagementData(FALLBACK_ENGAGEMENT_DATA);
        setSummary(FALLBACK_SUMMARY);
        setUsingFallback(true);
        setLoading(false);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        accept: "application/json",
      };

      const [usersRes, coursesRes, enrollmentsRes, certsRes] = await Promise.allSettled([
        fetch(`${API_BASE}/admin/users`, { headers }),
        fetch(`${API_BASE}/courses`, { headers }),
        fetch(`${API_BASE}/admin/enrollments`, { headers }),
        fetch(`${API_BASE}/all`, { headers }),
      ]);

      let users = [];
      let courses = [];
      let adminEnrollments = [];
      let certificates = [];

      if (usersRes.status === "fulfilled" && usersRes.value.ok) {
        const data = await safeParseJson(usersRes.value);
        users = Array.isArray(data?.users) ? data.users : Array.isArray(data) ? data : [];
      }
      if (coursesRes.status === "fulfilled" && coursesRes.value.ok) {
        const data = await safeParseJson(coursesRes.value);
        courses = Array.isArray(data?.courses) ? data.courses : Array.isArray(data) ? data : [];
      }
      if (enrollmentsRes.status === "fulfilled" && enrollmentsRes.value.ok) {
        const data = await safeParseJson(enrollmentsRes.value);
        adminEnrollments = Array.isArray(data) ? data : data?.enrollments || data?.data || [];
        if (!Array.isArray(adminEnrollments)) adminEnrollments = [];
      }
      if (certsRes.status === "fulfilled" && certsRes.value.ok) {
        const data = await safeParseJson(certsRes.value);
        const list = data?.certificates ?? data ?? [];
        certificates = Array.isArray(list) ? list : [];
      }

      // Fallback: if no enrollments from admin API, try teacher/course enrollments per course
      if (adminEnrollments.length === 0 && courses.length > 0) {
        for (const course of courses) {
          if (!course?.id) continue;
          try {
            const res = await fetch(`${API_BASE}/teacher/course/${course.id}/enrollments`, { headers });
            if (res.ok) {
              const data = await safeParseJson(res);
              const list = Array.isArray(data) ? data : data?.enrollments || data?.data || [];
              list.forEach((enr) =>
                adminEnrollments.push({
                  ...enr,
                  course_id: enr.course_id ?? course.id,
                  course: enr.course ?? { id: course.id, title: course.title, price: course.price },
                })
              );
            }
          } catch (e) {}
        }
      }
      if (adminEnrollments.length === 0 && courses.length > 0) {
        courses.forEach((c) => {
          if (Array.isArray(c.students))
            c.students.forEach((e) => adminEnrollments.push({ ...e, course_id: c.id, course: c }));
          else if (Array.isArray(c.enrolled))
            c.enrolled.forEach((e) => adminEnrollments.push({ ...e, course_id: c.id, course: c }));
        });
      }

      const courseById = new Map(courses.map((c) => [String(c.id), c]));
      adminEnrollments = adminEnrollments.map((e) => {
        if (e.course) return e;
        const cid = e.course_id ?? e.courseId;
        return { ...e, course: cid ? courseById.get(String(cid)) : null };
      });

      const now = new Date();
      const last7Months = [];
      for (let i = 6; i >= 0; i--) {
        const m = new Date(now.getFullYear(), now.getMonth() - i, 1);
        last7Months.push({
          name: MONTHS[m.getMonth()],
          year: m.getFullYear(),
          monthIndex: m.getMonth(),
          start: new Date(m.getFullYear(), m.getMonth(), 1, 0, 0, 0, 0),
          end: new Date(m.getFullYear(), m.getMonth() + 1, 0, 23, 59, 59, 999),
        });
      }

      // Revenue by month
      const revenueByMonth = last7Months.map(({ name, start, end }) => {
        const rev = adminEnrollments
          .filter((e) => {
            const d = getEnrollmentDate(e);
            return d && d >= start && d <= end;
          })
          .reduce((sum, e) => {
            const p = e.course?.price ?? e.price_paid ?? FALLBACK_PRICE;
            const num = typeof p === "number" ? p : Number(p);
            return sum + (num && !Number.isNaN(num) ? num : FALLBACK_PRICE);
          }, 0);
        return { name, revenue: rev };
      });
      const hasRevenue = revenueByMonth.some((r) => r.revenue > 0);
      if (hasRevenue) {
        setRevenueData(revenueByMonth);
      } else {
        setRevenueData(FALLBACK_REVENUE_DATA);
        setUsingFallback(true);
      }

      // Active users by month (last_login in month)
      const activeByMonth = last7Months.map(({ name, start, end }) => {
        const count = users.filter((u) => {
          const d = getLoginDate(u);
          return d && d >= start && d <= end;
        }).length;
        return { name, activeUsers: count };
      });

      // Course completions by month (certificates issued in month)
      const certDateFrom = (c) => getDateFrom(c, ["created_at", "createdAt", "issued_at", "completed_at"]);
      const completionsByMonth = last7Months.map(({ name, start, end }) => {
        const count = certificates.filter((c) => {
          const d = certDateFrom(c);
          return d && d >= start && d <= end;
        }).length;
        return { name, courseCompletions: count };
      });

      const usageCombined = last7Months.map((_, i) => ({
        name: last7Months[i].name,
        activeUsers: activeByMonth[i].activeUsers,
        courseCompletions: completionsByMonth[i].courseCompletions,
      }));
      const hasUsage = usageCombined.some((u) => u.activeUsers > 0 || u.courseCompletions > 0);
      if (hasUsage) {
        setUsageData(usageCombined);
      } else {
        setUsageData(FALLBACK_USAGE_DATA);
        setUsingFallback(true);
      }

      // Engagement: no API, always fallback
      setEngagementData(FALLBACK_ENGAGEMENT_DATA);

      // Summary
      const totalRevenue = revenueByMonth.reduce((s, r) => s + r.revenue, 0);
      const thisMonth = revenueByMonth[revenueByMonth.length - 1]?.revenue ?? 0;
      const lastMonth = revenueByMonth[revenueByMonth.length - 2]?.revenue ?? 1;
      const revenueDiff = lastMonth ? (thisMonth - lastMonth) / lastMonth : 0;

      const totalActive = activeByMonth.reduce((s, m) => s + m.activeUsers, 0);
      const recentActive = activeByMonth[activeByMonth.length - 1]?.activeUsers ?? 0;
      const prevActive = activeByMonth[activeByMonth.length - 2]?.activeUsers ?? 1;
      const usersDiff = prevActive ? (recentActive - prevActive) / prevActive : 0;

      const totalCompletions = completionsByMonth.reduce((s, m) => s + m.courseCompletions, 0);
      const recentCompletions = completionsByMonth[completionsByMonth.length - 1]?.courseCompletions ?? 0;
      const prevCompletions = completionsByMonth[completionsByMonth.length - 2]?.courseCompletions ?? 1;
      const completionsDiff = prevCompletions ? (recentCompletions - prevCompletions) / prevCompletions : 0;

      setSummary({
        revenue: totalRevenue || FALLBACK_SUMMARY.revenue,
        revenueDiff: hasRevenue ? revenueDiff : FALLBACK_SUMMARY.revenueDiff,
        activeUsers: totalActive || FALLBACK_SUMMARY.activeUsers,
        usersDiff: hasUsage ? usersDiff : FALLBACK_SUMMARY.usersDiff,
        courseCompletions: totalCompletions || FALLBACK_SUMMARY.courseCompletions,
        completionsDiff: hasUsage ? completionsDiff : FALLBACK_SUMMARY.completionsDiff,
        avgSession: FALLBACK_SUMMARY.avgSession,
        avgDiff: FALLBACK_SUMMARY.avgDiff,
      });

      retryCountRef.current = 0;
    } catch (err) {
      console.error("Reports fetch error:", err);
      setRevenueData(FALLBACK_REVENUE_DATA);
      setUsageData(FALLBACK_USAGE_DATA);
      setEngagementData(FALLBACK_ENGAGEMENT_DATA);
      setSummary(FALLBACK_SUMMARY);
      setUsingFallback(true);
      if (retryCountRef.current < 1) {
        retryCountRef.current += 1;
        setError("Loading failed. Retrying…");
        setTimeout(() => {
          setError("");
          fetchReportsData();
        }, 1500);
        return;
      }
      setError(err.message || "Unable to load report data. Using fallback data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsData();
  }, []);

  function exportToCSV(type = "revenue") {
    const data = type === "usage" ? usageData : revenueData;
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const rows = data.map((row) => headers.map((h) => `"${row[h]}"`).join(","));
    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = type === "usage" ? "usage_report.csv" : "revenue_report.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  function downloadPDF() {
    alert("PDF export coming soon. Use CSV for now.");
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Reports</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Site-wide reports on revenue and usage. Export data in CSV format.
        </p>
      </div>

      <div className="flex border-b border-gray-300 dark:border-gray-600 mb-8">
        <button
          className={`py-2 px-4 font-semibold ${activeTab === "Overview" ? "border-b-2 border-blue-600 text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"}`}
          onClick={() => setActiveTab("Overview")}
        >
          Overview
        </button>
        <button
          className={`py-2 px-4 font-semibold ${activeTab === "Custom" ? "border-b-2 border-blue-600 text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"}`}
          onClick={() => setActiveTab("Custom")}
        >
          Custom
        </button>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 dark:border-red-500 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium flex-1">{error}</span>
          <button
            onClick={() => { retryCountRef.current = 0; setError(""); fetchReportsData(); }}
            disabled={loading}
            className="px-3 py-1.5 rounded-md bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/60 font-medium disabled:opacity-50"
          >
            Retry
          </button>
          <button onClick={() => setError("")} className="p-1 text-red-600 dark:text-red-400 hover:text-red-800" title="Dismiss">×</button>
        </div>
      )}

      {usingFallback && !loading && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 dark:border-amber-500 text-amber-800 dark:text-amber-300 px-4 py-2 rounded-lg mb-6 text-sm">
          Some report data is unavailable; showing fallback data where needed.
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-500 dark:text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin mr-2" />
          Loading report data…
        </div>
      ) : activeTab === "Overview" ? (
        <>
          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">Revenue</h2>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="mb-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">Revenue</p>
                <p className="text-4xl font-bold text-gray-800 dark:text-white">
                  ₹{summary.revenue.toLocaleString("en-IN")}
                </p>
                <p className={`text-sm ${summary.revenueDiff >= 0 ? "text-green-500 dark:text-green-400" : "text-red-500 dark:text-red-400"}`}>
                  Last 30 days {summary.revenueDiff >= 0 ? "+" : ""}{(summary.revenueDiff * 100).toFixed(0)}%
                </p>
              </div>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <AreaChart data={revenueData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Revenue"]} />
                    <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">Usage</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="mb-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Active Users</p>
                  <p className="text-4xl font-bold text-gray-800 dark:text-white">{summary.activeUsers.toLocaleString()}</p>
                  <p className={`text-sm ${summary.usersDiff >= 0 ? "text-green-500 dark:text-green-400" : "text-red-500 dark:text-red-400"}`}>
                    Last 30 days {summary.usersDiff >= 0 ? "+" : ""}{(summary.usersDiff * 100).toFixed(0)}%
                  </p>
                </div>
                <div style={{ width: "100%", height: 200 }}>
                  <ResponsiveContainer>
                    <BarChart data={usageData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip />
                      <Bar dataKey="activeUsers" fill="#6366f1" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="mb-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Course Completions</p>
                  <p className="text-4xl font-bold text-gray-800 dark:text-white">{summary.courseCompletions.toLocaleString()}</p>
                  <p className={`text-sm ${summary.completionsDiff >= 0 ? "text-green-500 dark:text-green-400" : "text-red-500 dark:text-red-400"}`}>
                    Last 30 days {summary.completionsDiff >= 0 ? "+" : ""}{(summary.completionsDiff * 100).toFixed(0)}%
                  </p>
                </div>
                <div style={{ width: "100%", height: 200 }}>
                  <ResponsiveContainer>
                    <BarChart data={usageData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip />
                      <Bar dataKey="courseCompletions" fill="#6366f1" radius={[10, 10, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">User Engagement</h2>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="mb-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">Average Session Duration</p>
                <p className="text-4xl font-bold text-gray-800 dark:text-white">{summary.avgSession} minutes</p>
                <p className={`text-sm ${summary.avgDiff >= 0 ? "text-green-500 dark:text-green-400" : "text-red-500 dark:text-red-400"}`}>
                  Last 30 days {summary.avgDiff >= 0 ? "+" : ""}{(summary.avgDiff * 100).toFixed(0)}%
                </p>
              </div>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <BarChart data={engagementData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="duration" fill="#6366f1" barSize={15} radius={[0, 10, 10, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">Custom Reports</h2>
          <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow border border-gray-200 dark:border-gray-700">
            <p className="mb-2 font-medium text-gray-700 dark:text-gray-300">Filter & download custom report (coming soon)</p>
            <p className="text-gray-500 dark:text-gray-400">Custom reporting tools are under development.</p>
          </div>
        </section>
      )}

      {!loading && (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-4">Export Data</h2>
          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 text-gray-800 dark:text-white font-semibold py-2 px-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
              onClick={() => exportToCSV("revenue")}
              disabled={!revenueData.length}
            >
              <RefreshCw className="w-4 h-4" />
              Download Revenue CSV
            </button>
            <button
              className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 text-gray-800 dark:text-white font-semibold py-2 px-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
              onClick={() => exportToCSV("usage")}
              disabled={!usageData.length}
            >
              <RefreshCw className="w-4 h-4" />
              Download Usage CSV
            </button>
            <button
              className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 text-gray-800 dark:text-white font-semibold py-2 px-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
              onClick={downloadPDF}
            >
              Download PDF
            </button>
          </div>
        </section>
      )}

      <section className="mt-12 mb-20">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white mb-2">Meta Ads / Pixels Integration</h2>
        <div className="bg-amber-50 dark:bg-amber-900/20 border-l-4 border-amber-400 dark:border-amber-500 p-6 rounded-lg">
          <p className="text-gray-700 dark:text-gray-300 font-medium mb-1">Pixel Tracking & Meta Ads</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
            Add Meta/Facebook Pixel or analytics tracking here (conversion, retargeting, or analytics).
          </p>
          <div className="flex items-center my-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 px-3 py-2 rounded-lg">
            <code className="text-gray-500 dark:text-gray-400 text-xs">{/* Meta Pixel placeholder */}</code>
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-2">
            <b>Note:</b> Admins can add Pixels code for conversion tracking & ad analytics.
          </p>
        </div>
      </section>
    </div>
  );
}
