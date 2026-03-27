"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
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
import {
  Users,
  BookOpen,
  BarChart2,
  Loader2,
  AlertCircle,
  RefreshCw,
  UserPlus,
  FileText,
  Target,
  UserCheck,
  CreditCard,
  ChevronRight,
} from "lucide-react";
const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

// Safely parse JSON from a Response, falling back to text or empty object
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

const StatCard = ({ title, value, change, changeType, loading }) => (
  <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
    {loading ? (
      <div className="flex items-center mt-2">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400 dark:text-gray-500" />
      </div>
    ) : (
      <>
        <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{value}</p>
        {change && (
          <p
            className={`text-sm mt-2 ${
              changeType === "increase" ? "text-green-500 dark:text-green-400" : "text-red-500 dark:text-red-400"
            }`}
          >
            {change}
          </p>
        )}
      </>
    )}
  </div>
);

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  // Statistics
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [teachersCount, setTeachersCount] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalEnrollments, setTotalEnrollments] = useState(0);
  const [totalAssessments, setTotalAssessments] = useState(0);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(null); // null = not loaded, number = value
  const [userGrowthData, setUserGrowthData] = useState([]);
  const [courseDistributionData, setCourseDistributionData] = useState([]);
  const [recentActivityData, setRecentActivityData] = useState([]);
  const retryCountRef = useRef(0);
  const MAX_AUTO_RETRIES = 1;

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Helper function to extract date from user or enrollment object
  const getDateFromObject = (obj, fields) => {
    for (const field of fields) {
      if (obj[field]) {
        try {
          const date = new Date(obj[field]);
          if (!isNaN(date.getTime())) {
            return date;
          }
        } catch (e) {}
      }
    }
    return null;
  };

  // Helper function to extract date from user
  const getUserDate = (user) => {
    const dateFields = ['created_at', 'createdAt', 'date_joined', 'registration_date', 'joined_at', 'created'];
    return getDateFromObject(user, dateFields);
  };

  // Helper function to get enrollment date
  const getEnrollmentDate = (enrollment) => {
    const enrollmentFields = [
      'enrolled_at',
      'enroll_date',
      'created_at',
      'createdAt',
      'date_joined',
      'registration_date',
      'joined_at',
    ];
    return getDateFromObject(enrollment, enrollmentFields);
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_BASE_URL) {
        setError("Backend URL not configured. Check NEXT_PUBLIC_BACKEND_URL.");
        setLoading(false);
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No access token found. Please login again.");
        setLoading(false);
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        accept: "application/json",
      };

      // Fetch users, courses, enrollments, assessments, leads
      const [
        usersResponse,
        coursesResponse,
        enrollmentsResponse,
        assessmentsResponse,
        leadsResponse,
      ] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/admin/users`, { headers }),
        fetch(`${API_BASE_URL}/courses`, { headers }),
        fetch(`${API_BASE_URL}/admin/enrollments`, { headers }),
        fetch(`${API_BASE_URL}/assessments`, { headers }),
        fetch(`${API_BASE_URL}/leads/`, { headers }),
      ]);

      let users = [];
      let courses = [];
      let adminEnrollments = [];

      // Users
      if (usersResponse.status === "fulfilled" && usersResponse.value.ok) {
        const usersData = await safeParseJson(usersResponse.value);
        users = Array.isArray(usersData?.users) ? usersData.users : Array.isArray(usersData) ? usersData : [];
        setTotalUsers(users.length);

        const roleLower = (u) => (u.role || "").toLowerCase();
        setStudentsCount(users.filter((u) => roleLower(u) === "student").length);
        setTeachersCount(users.filter((u) => roleLower(u) === "teacher").length);

        // Active users (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const active = users.filter((user) => {
          const loginFields = ["last_login", "lastLogin", "last_login_at", "lastLoginAt"];
          for (const field of loginFields) {
            if (user[field]) {
              try {
                const loginDate = new Date(user[field]);
                if (!isNaN(loginDate.getTime())) return loginDate >= thirtyDaysAgo;
              } catch (e) {}
            }
          }
          return false;
        }).length;
        setActiveUsers(active);
      } else {
        setTotalUsers(0);
        setActiveUsers(0);
        setStudentsCount(0);
        setTeachersCount(0);
      }

      // Courses
      if (coursesResponse.status === "fulfilled" && coursesResponse.value.ok) {
        const coursesData = await safeParseJson(coursesResponse.value);
        courses = Array.isArray(coursesData?.courses) ? coursesData.courses : Array.isArray(coursesData) ? coursesData : [];
        setTotalCourses(courses.length);

        setCourseDistributionData(generateCourseDistribution(courses));
      } else {
        setTotalCourses(0);
        setCourseDistributionData([]);
      }

      // Admin enrollments: same pattern as manageUsers, Payment_Subscription, enrollStudent
      // 1) Prefer GET /admin/enrollments
      if (enrollmentsResponse.status === "fulfilled" && enrollmentsResponse.value.ok) {
        try {
          const enrollmentsData = await safeParseJson(enrollmentsResponse.value);
          adminEnrollments = Array.isArray(enrollmentsData)
            ? enrollmentsData
            : enrollmentsData?.enrollments || enrollmentsData?.data || [];
          if (!Array.isArray(adminEnrollments)) adminEnrollments = [];
        } catch (e) {
          console.error("Error parsing admin enrollments response:", e);
          adminEnrollments = [];
        }
      }

      // 2) Fallback: if no enrollments from admin API, use teacher/course/:id/enrollments per course (same as manageUsers & Payment_Subscription)
      if (adminEnrollments.length === 0 && courses.length > 0) {
        const fallbackList = [];
        for (const course of courses) {
          if (!course?.id) continue;
          try {
            const enrollRes = await fetch(`${API_BASE_URL}/teacher/course/${course.id}/enrollments`, { headers });
            if (enrollRes.ok) {
              const enrollData = await safeParseJson(enrollRes);
              const list = Array.isArray(enrollData) ? enrollData : enrollData?.enrollments || enrollData?.data || [];
              list.forEach((enr) =>
                fallbackList.push({
                  ...enr,
                  course_id: enr.course_id ?? course.id,
                  course: enr.course ?? { id: course.id, title: course.title, name: course.name ?? course.title, price: course.price, currency_symbol: course.currency_symbol },
                })
              );
            }
          } catch (e) {
            /* skip this course */
          }
        }
        adminEnrollments = fallbackList;
      }

      // 3) If still empty, use course.students / course.enrolled from courses (no extra API calls)
      if (adminEnrollments.length === 0 && courses.length > 0) {
        const fromCourses = [];
        courses.forEach((course) => {
          if (Array.isArray(course.students)) {
            course.students.forEach((enrollment) =>
              fromCourses.push({ ...enrollment, course_id: course.id, course })
            );
          } else if (Array.isArray(course.enrolled)) {
            course.enrolled.forEach((enrollment) =>
              fromCourses.push({ ...enrollment, course_id: course.id, course })
            );
          }
        });
        adminEnrollments = fromCourses;
      }

      // Enrich enrollments with course (and price) when missing – admin API often returns only course_id
      const courseById = new Map((courses || []).map((c) => [String(c.id), c]));
      adminEnrollments = adminEnrollments.map((e) => {
        if (e.course) return e;
        const cid = e.course_id ?? e.courseId;
        const course = cid ? courseById.get(String(cid)) : null;
        return { ...e, course: course ?? e.course };
      });

      // Fetch course prices from GET /courses/{course_id}/price?country=XX (fallback to first available if not found for country)
      const DEFAULT_PRICE_COUNTRY = "IN";
      const uniqueCourseIds = [...new Set(adminEnrollments.map((e) => e.course_id ?? e.courseId).filter(Boolean))];
      const courseIdToPrice = new Map();
      if (uniqueCourseIds.length > 0) {
        const priceResults = await Promise.allSettled(
          uniqueCourseIds.map((cid) =>
            fetch(`${API_BASE_URL}/courses/${cid}/price?country=${DEFAULT_PRICE_COUNTRY}`, { headers })
          )
        );
        await Promise.all(
          priceResults.map(async (result, i) => {
            const cid = uniqueCourseIds[i];
            if (result.status !== "fulfilled" || !result.value.ok) return;
            try {
              const data = await safeParseJson(result.value);
              // API may return price as string or { price?: number } or raw number
              const p = data?.price ?? data?.amount ?? data;
              const num = typeof p === "number" ? p : Number(p);
              if (!Number.isNaN(num) && num > 0) courseIdToPrice.set(String(cid), num);
            } catch (_) {}
          })
        );
      }

      // Set state from adminEnrollments (count, growth, revenue)
      setTotalEnrollments(adminEnrollments.length);
      setUserGrowthData(generateEnrollmentGrowthData(adminEnrollments));
      // Revenue: prefer price from /courses/{id}/price API, then course.price, price_paid; if null/0 use 40000
      const FALLBACK_PRICE = 40000;
      const revenue = adminEnrollments.reduce((sum, e) => {
        const cid = e.course_id ?? e.courseId;
        const apiPrice = cid ? courseIdToPrice.get(String(cid)) : undefined;
        const raw = apiPrice ?? e.course?.price ?? e.price_paid ?? FALLBACK_PRICE;
        const num = typeof raw === "number" && !Number.isNaN(raw) ? raw : Number(raw);
        const value = (num && num > 0) ? num : FALLBACK_PRICE;
        return sum + value;
      }, 0);
      setTotalRevenue(revenue);

      // Assessments count
      if (assessmentsResponse.status === "fulfilled" && assessmentsResponse.value.ok) {
        try {
          const assessmentsData = await safeParseJson(assessmentsResponse.value);
          const list = assessmentsData?.assessments || assessmentsData?.data || assessmentsData;
          setTotalAssessments(Array.isArray(list) ? list.length : 0);
        } catch (e) {
          setTotalAssessments(0);
        }
      } else {
        setTotalAssessments(0);
      }

      // Leads count
      if (leadsResponse.status === "fulfilled" && leadsResponse.value.ok) {
        try {
          const leadsData = await safeParseJson(leadsResponse.value);
          const list = leadsData?.leads ?? leadsData?.data ?? leadsData;
          const count = Array.isArray(list) ? list.length : (typeof leadsData?.total === "number" ? leadsData.total : 0);
          setTotalLeads(count);
        } catch (e) {
          setTotalLeads(0);
        }
      } else {
        setTotalLeads(0);
      }

      // Recent activity: new users + recent enrollments
      setRecentActivityData(generateRecentActivity(users, adminEnrollments));
      retryCountRef.current = 0; // reset on success
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      const message = err.message || "Failed to load dashboard data. Please try again.";
      if (retryCountRef.current < MAX_AUTO_RETRIES) {
        retryCountRef.current += 1;
        setError("Loading failed. Retrying…");
        setTimeout(() => {
          setError("");
          fetchDashboardData();
        }, 1500);
        return;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // User registration growth chart (for fallback, not used anymore)
  // const generateUserGrowthData = (users) => {...}

  // Enrollment/user growth by month from enrollments
  const generateEnrollmentGrowthData = (enrollments) => {
    // Prepare Months
    const MONTHS = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const now = new Date();
    let data = [];
    for (let i = 6; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = MONTHS[month.getMonth()];
      const year = month.getFullYear();
      const monthStart = new Date(year, month.getMonth(), 1, 0, 0, 0, 0);
      const monthEnd = new Date(year, month.getMonth() + 1, 0, 23, 59, 59, 999);

      // Count enrollments with enrolled date in this month
      const inMonth = enrollments.filter((enr) => {
        const date = getEnrollmentDate(enr);
        return date && date >= monthStart && date <= monthEnd;
      }).length;

      data.push({
        name: monthName,
        users: inMonth,
      });
    }
    return data;
  };

  const generateCourseDistribution = (courses) => {
    const distribution = {
      Beginner: 0,
      Intermediate: 0,
      Advanced: 0,
      Specialized: 0,
    };

    courses.forEach((course) => {
      const level = course.level || course.difficulty || "Beginner";
      if (distribution[level]) {
        distribution[level]++;
      } else {
        distribution["Specialized"]++;
      }
    });

    return Object.entries(distribution)
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0);
  };

  const generateRecentActivity = (users, enrollments = []) => {
    const items = [];
    users.forEach((user) => {
      const d = getUserDate(user);
      if (d) items.push({ sortDate: d, activity: "New user registered", user: `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.email || "Unknown", timestamp: formatDate(d) });
    });
    (enrollments || []).forEach((enr) => {
      const d = getEnrollmentDate(enr);
      if (d) {
        const name = enr.user ? (`${enr.user.first_name || ""} ${enr.user.last_name || ""}`.trim() || enr.user.email) : (enr.student_name || enr.email || "Student");
        const courseName = enr.course?.title || enr.course?.name || "Course";
        items.push({ sortDate: d, activity: "Enrollment", user: name, extra: courseName, timestamp: formatDate(d) });
      }
    });
    return items
      .sort((a, b) => b.sortDate - a.sortDate)
      .slice(0, 8)
      .map(({ activity, user, extra, timestamp }) => ({ activity, user: extra ? `${user} → ${extra}` : user, timestamp }));
  };

  const formatDate = (dateInput) => {
    try {
      const date = new Date(dateInput);
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateInput;
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  const formatRevenue = (val) =>
    val === null ? "—" : typeof val === "number" ? `₹${val.toLocaleString("en-IN")}` : val;

  if (loading && totalUsers === 0 && totalCourses === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600 dark:text-blue-400" />
          <p className="text-muted-foreground dark:text-gray-400">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h2>
          <p className="text-gray-600 dark:text-gray-400">Overview of site-wide analytics</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="Refresh data"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 dark:border-red-500 text-red-800 dark:text-red-300 px-4 py-3 rounded-lg flex items-center gap-3 mb-6">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium flex-1">{error}</span>
          <button
            onClick={() => { retryCountRef.current = 0; setError(""); fetchDashboardData(); }}
            disabled={loading}
            className="px-3 py-1.5 rounded-md bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/60 font-medium disabled:opacity-50"
          >
            Retry
          </button>
          <button
            onClick={() => setError("")}
            className="p-1 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
            title="Dismiss"
          >
            ×
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        <StatCard title="Total Users" value={totalUsers.toLocaleString()} change={null} changeType="increase" loading={loading} />
        <StatCard title="Active Users (30d)" value={activeUsers.toLocaleString()} change={null} changeType="increase" loading={loading} />
        <StatCard title="Students" value={studentsCount.toLocaleString()} change={null} changeType="increase" loading={loading} />
        <StatCard title="Teachers" value={teachersCount.toLocaleString()} change={null} changeType="increase" loading={loading} />
        <StatCard title="Total Courses" value={totalCourses.toLocaleString()} change={null} changeType="increase" loading={loading} />
        <StatCard title="Enrollments" value={totalEnrollments > 0 ? totalEnrollments.toLocaleString() : "0"} change={null} changeType="increase" loading={loading} />
        <StatCard title="Assessments" value={totalAssessments.toLocaleString()} change={null} changeType="increase" loading={loading} />
        <StatCard title="Leads" value={totalLeads.toLocaleString()} change={null} changeType="increase" loading={loading} />
        <StatCard title="Revenue" value={formatRevenue(totalRevenue)} change={null} changeType="increase" loading={loading} />
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Quick actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <Link
            href="/admin/dashboard/manageUsers"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Users className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Manage Users</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
          <Link
            href="/admin/dashboard/enrollStudent"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <UserPlus className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Enroll Student</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
          <Link
            href="/admin/dashboard/createCourses"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <BookOpen className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Create Courses</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
          <Link
            href="/admin/dashboard/createAssessments"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Create Assignments</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
          <Link
            href="/admin/dashboard/leadsPage"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Target className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Leads</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
          <Link
            href="/admin/dashboard/teacher-applications"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <UserCheck className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Teacher Applications</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
          <Link
            href="/admin/dashboard/reports"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <BarChart2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Reports & Analytics</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
          <Link
            href="/admin/dashboard/Payment_Subscription"
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <CreditCard className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <span className="text-gray-800 dark:text-gray-200">Payments & Subscription</span>
            <ChevronRight className="w-4 h-4 ml-auto text-gray-400" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">User Growth</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Enrollment Growth Over Time</p>
          {loading ? (
            <div className="flex items-center justify-center h-[300px]">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400 dark:text-gray-500" />
            </div>
          ) : userGrowthData.length > 0 ? (
            <>
              <div className="flex items-baseline">
                <p className="text-3xl font-bold text-gray-800 dark:text-white">
                  {userGrowthData.reduce((sum, item) => sum + item.users, 0)}
                </p>
                <p className="text-sm text-green-500 dark:text-green-400 ml-2">Last 7 Months</p>
              </div>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <AreaChart data={userGrowthData} margin={{ top: 16, right: 24, left: 8, bottom: 8 }}>
                    <defs>
                      <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} width={28} />
                    <Tooltip
                      contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
                      formatter={(value) => [value, "Enrollments"]}
                    />
                    <Area
                      type="natural"
                      dataKey="users"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorUv)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
              <p>No enrollment growth data available</p>
            </div>
          )}
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Course Distribution</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Course Distribution by Level</p>
          {loading ? (
            <div className="flex items-center justify-center h-[300px]">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400 dark:text-gray-500" />
            </div>
          ) : courseDistributionData.length > 0 ? (
            <>
              <div className="flex items-baseline">
                <p className="text-3xl font-bold text-gray-800 dark:text-white">
                  {courseDistributionData.reduce((sum, item) => sum + item.value, 0)}
                </p>
                <p className="text-sm text-green-500 dark:text-green-400 ml-2">Total Courses</p>
              </div>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <BarChart
                    data={courseDistributionData}
                    layout="vertical"
                    margin={{ top: 16, right: 24, bottom: 16, left: 8 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} width={100} />
                    <Tooltip
                      contentStyle={{ borderRadius: 8, border: "1px solid #e5e7eb" }}
                      formatter={(value) => [value, "Courses"]}
                    />
                    <Bar
                      dataKey="value"
                      fill="#6366f1"
                      radius={[0, 8, 8, 0]}
                      barSize={28}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
              <p>No course distribution data available</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Recent Activity</h3>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400 dark:text-gray-500" />
          </div>
        ) : recentActivityData.length > 0 ? (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-400">Activity</th>
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-400">User</th>
                <th className="p-3 text-sm font-semibold text-gray-500 dark:text-gray-400">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {recentActivityData.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <td className="p-3 text-gray-800 dark:text-gray-200">
                    {item.activity}
                  </td>
                  <td className="p-3 text-gray-800 dark:text-gray-200">
                    {item.user}
                  </td>
                  <td className="p-3 text-gray-600 dark:text-gray-400">
                    {item.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No recent activity available</p>
          </div>
        )}
      </div>
    </>
  );
}
