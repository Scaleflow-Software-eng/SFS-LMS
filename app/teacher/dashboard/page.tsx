"use client";
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  Calendar,
  FileCheck2,
  School,
  BarChart3,
  Loader2,
  AlertCircle,
  TrendingUp,
  Users,
  Award,
  BookOpen,
  Target,
  CheckCircle2
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface DashboardStats {
  totalCourses?: number;
  totalStudents?: number;
  totalEnrollments?: number;
  completionRate?: number;
  averageScore?: number;
  recentEnrollments?: number;
  recentSubmissions?: number;
}

interface PerformanceData {
  week: string;
  score: number;
}

interface ResourceCompletionChartData {
  name: string;
  count: number;
}

interface StrugglStudent {
  student_id: string;
  name: string;
  email: string;
  risk_level: string;
  metrics: {
    lesson_completion_rate: number;
    average_assessment_score: number;
  };
}

interface TopStudent {
  student_id: string;
  name: string;
  overall_score: number;
  lesson_completion_rate: number;
}

// --- NEW --- Enrollment API Section
interface EnrollmentProfile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  [key: string]: any;
}
interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  payment_status: string;
  amount: number;
  currency_symbol: string;
  created_at: string;
  expires_at: string;
  discount_applied: number;
  enrolled_at: string;
  price_paid: number | null;
  status: string;
  discount_code: string | null;
  enrolled_by_admin_old: boolean | null;
  enrolled_by_admin: string | null;
  profiles: EnrollmentProfile;
}

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('access_token') || localStorage.getItem('authToken');
};

// Fetch functions for React Query
const fetchDashboardStats = async () => {
  const token = getAuthToken();
  if (!token) throw new Error("Authentication required. Please login again.");
  const response = await fetch(`${API_BASE_URL}/teacher/dashboard/stats`, {
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
  });
  if (!response.ok) return null;
  return response.json();
};

const fetchProfile = async () => {
  const token = getAuthToken();
  if (!token) throw new Error("Authentication required. Please login again.");
  const response = await fetch(`${API_BASE_URL}/profile/me`, {
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
  });
  if (!response.ok) return null;
  return response.json();
};

const fetchCourses = async () => {
  const token = getAuthToken();
  if (!token) throw new Error("Authentication required. Please login again.");
  const response = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
  });
  if (!response.ok) return [];
  return response.json();
};

const fetchEnrollments = async () => {
  const token = getAuthToken();
  if (!token) throw new Error("Authentication required. Please login again.");
  const response = await fetch(`${API_BASE_URL}/teacher/my-courses/enrollments`, {
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
  });
  if (!response.ok) return null;
  return response.json();
};

// Do NOT fetch resource completions if teacher has no courses
const fetchResourceCompletions = async (coursesArr: any[]) => {
  const token = getAuthToken();
  if (!token) throw new Error("Authentication required. Please login again.");
  if (!Array.isArray(coursesArr) || coursesArr.length === 0) {
    // No courses, don't fetch resource completions API
    return { completions: [] };
  }
  const response = await fetch(`${API_BASE_URL}/courses/resources/completions`, {
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
  });
  if (!response.ok) return { completions: [] };
  return response.json();
};

import { useState, useEffect } from "react";

export default function TeacherDashboard() {
  // We'll need to wait for the courses API before calling resource completions
  const { data: statsRaw, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
    retry: 1,
  });

  const { data: profileRaw, isLoading: profileLoading, error: profileError } = useQuery({
    queryKey: ['profile'],
    queryFn: fetchProfile,
    retry: 1,
  });

  const { data: coursesRaw, isLoading: coursesLoading, error: coursesError } = useQuery({
    queryKey: ['courses'],
    queryFn: fetchCourses,
    retry: 1,
  });

  const { data: enrollmentsDataRaw, isLoading: enrollmentsLoading, error: enrollmentsError } = useQuery({
    queryKey: ['enrollments'],
    queryFn: fetchEnrollments,
    retry: 1,
  });

  // Track processed courses array so we know whether to fetch resource completions
  const coursesArr = useMemo(() => {
    if (coursesLoading) return [];
    if (Array.isArray(coursesRaw)) {
      return coursesRaw;
    }
    if (Array.isArray(coursesRaw?.courses)) {
      return coursesRaw.courses;
    }
    if (Array.isArray(coursesRaw?.data)) {
      return coursesRaw.data;
    }
    return [];
  }, [coursesRaw, coursesLoading]);

  // Only fetch resource completions if teacher has courses (and thus may have resources) — not based on enrollments
  const {
    data: resourcesRaw,
    isLoading: resourcesLoading,
    error: resourcesError
  } = useQuery({
    queryKey: ['resourceCompletions', coursesArr.length],
    queryFn: () => fetchResourceCompletions(coursesArr),
    enabled: !coursesLoading && coursesArr.length > 0,
    retry: 1,
  });

  // Compute derived data using useMemo to avoid recalculations
  const processedData = useMemo(() => {
    if (statsLoading || profileLoading || coursesLoading || enrollmentsLoading) {
      // NOTE: don't add resourcesLoading here because that query may be disabled if no courses!
      return null;
    }

    let stats = {
      totalCourses: 0,
      totalStudents: 0,
      totalEnrollments: 0,
      completionRate: 0,
      averageScore: 0,
      recentEnrollments: 0,
      recentSubmissions: 0
    };
    let teacherName = "Expert";
    let enrollmentApiData: { total_enrollments: number; enrollments: Enrollment[] } | null = null;
    let studentPerformanceData: any[] = [];
    let resourceCompletionsChart: ResourceCompletionChartData[] = [];
    let resourceCompletionRate = 0;
    let totalEnrollmentsActual: number | null = null;
    let uniqueStudentCount = 0;

    // Stats processing
    const statData = statsRaw || {};
    stats = {
      ...stats,
      totalStudents: statData?.students?.total_unique || 0,
      totalEnrollments: statData?.students?.total_enrollments || 0,
      completionRate: statData?.students?.completion_rate ?? 0,
      averageScore: statData?.assessments?.average_score || 0,
      recentEnrollments: statData?.engagement?.recent_enrollments_7days || 0,
      recentSubmissions: statData?.engagement?.recent_submissions_7days || 0
    };

    // Profile processing
    if (profileRaw?.profile?.first_name) {
      teacherName = profileRaw.profile.first_name || "Expert";
    }

    // Enrollment data processing
    let enrollmentsCount = 0;
    let studentIdSet = new Set<string>();
    let enrollmentChartData: any[] = [];

    if (
      enrollmentsDataRaw &&
      typeof enrollmentsDataRaw.total_students === "number" &&
      Array.isArray(enrollmentsDataRaw.enrollments)
    ) {
      enrollmentApiData = {
        total_enrollments: enrollmentsDataRaw.enrollments.length,
        enrollments: enrollmentsDataRaw.enrollments
      };
      enrollmentsCount = enrollmentsDataRaw.enrollments.length;

      // Count unique students and build enrollment chart data by month
      const enrollmentsByMonth: Record<string, number> = {};
      
      enrollmentsDataRaw.enrollments.forEach((enr: any) => {
        if (enr && enr.student_id) {
          studentIdSet.add(enr.student_id);
          
          // Group by month for enrollment trend
          const dateObj = new Date(enr.enrolled_at);
          const monthKey = dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
          enrollmentsByMonth[monthKey] = (enrollmentsByMonth[monthKey] || 0) + 1;
        }
      });

      // Convert to chart format
      enrollmentChartData = Object.entries(enrollmentsByMonth)
        .sort()
        .map(([month, count]) => ({ name: month, enrollments: count }));

      studentPerformanceData = enrollmentChartData;
    } else if (coursesArr?.length > 0) {
      // Fallback: sum from all course properties
      let myCoursesTotalEnrollments = 0;
      for (const c of coursesArr) {
        if (typeof c.total_enrollments === "number") {
          myCoursesTotalEnrollments += c.total_enrollments;
        } else if (typeof c.enrollments === "number") {
          myCoursesTotalEnrollments += c.enrollments;
        } else if (typeof c.studentCount === "number") {
          myCoursesTotalEnrollments += c.studentCount;
        } else if (typeof c.students === "number") {
          myCoursesTotalEnrollments += c.students;
        }

      }
      enrollmentsCount = myCoursesTotalEnrollments;
    }
    totalEnrollmentsActual = enrollmentsCount > 0 ? enrollmentsCount : null;

    // Save uniqueStudentCount only if we found any
    if (studentIdSet.size > 0) {
      uniqueStudentCount = studentIdSet.size;
    } else {
      uniqueStudentCount = statData?.students?.total_unique || 0;
    }

    // Resource completions + completion rate — only show resources linked to teacher's courses
    const teacherCourseIds = new Set(
      coursesArr.map((c: any) => (c.id ?? c.course_id ?? "").toString()).filter(Boolean)
    );
    let completions: any[] = [];
    if (coursesArr.length > 0 && resourcesRaw && Array.isArray(resourcesRaw.completions)) {
      const raw = resourcesRaw.completions as any[];
      completions = raw.filter((c: any) => {
        const cid = (c.course_id ?? c.courseId ?? "").toString();
        if (!cid) return teacherCourseIds.size === 0;
        return teacherCourseIds.has(cid);
      });
    }
    if (completions.length > 0) {
      const resourceCountMap: Record<string, number> = {};
      completions.forEach((c) => {
        const name: string = c.resource_name || "Unknown";
        resourceCountMap[name] = (resourceCountMap[name] || 0) + 1;
      });
      const chartArr: ResourceCompletionChartData[] = Object.entries(resourceCountMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({
          name: name.length > 25 ? name.substring(0, 23) + '...' : name,
          count
        }));
      
      resourceCompletionsChart = chartArr;

      // Completion rate: normalized to 0–100 only (cap at 100 regardless of resource count)
      const uniqueResourceNames = new Set(completions.map((c) => c.resource_name));
      const rawRate = (completions.length / (uniqueResourceNames.size || 1)) * 100;
      resourceCompletionRate = Math.min(100, Number(rawRate.toFixed(1)));
      stats.completionRate = resourceCompletionRate;
    }

    return {
      stats,
      teacherName,
      courses: coursesArr,
      enrollmentApiData,
      studentPerformanceData,
      resourceCompletionsChart,
      resourceCompletionRate,
      totalEnrollmentsActual,
      uniqueStudentCount
    };
  }, [
    statsRaw,
    profileRaw,
    coursesArr,
    enrollmentsDataRaw,
    resourcesRaw,
    statsLoading,
    profileLoading,
    coursesLoading,
    enrollmentsLoading,
    // don't depend on resourcesLoading here on purpose
  ]);

  // Compute the most reliable total enrollment number shown on cards, using API, then courses fallback, then stats
  const actualEnrollmentCount: number = useMemo(() => {
    if (!processedData) return 0;
    if (
      processedData.enrollmentApiData &&
      typeof processedData.enrollmentApiData.total_enrollments === 'number' &&
      processedData.enrollmentApiData.total_enrollments > 0
    ) {
      return processedData.enrollmentApiData.total_enrollments;
    }
    if (
      processedData.stats.totalEnrollments === 0 &&
      processedData.totalEnrollmentsActual !== null
    ) {
      return processedData.totalEnrollmentsActual;
    }
    return processedData.stats.totalEnrollments || 0;
  }, [processedData]);

  // Compute most reliable unique student count (use uniqueStudentCount, otherwise stats fallback)
  const actualUniqueStudentCount: number = useMemo(() => {
    if (!processedData) return 0;
    return processedData.uniqueStudentCount > 0 ? processedData.uniqueStudentCount : processedData.stats.totalStudents || 0;
  }, [processedData]);

  // Handle loading state
  // If we have zero courses, resourceCompletions query is not even started
  const isLoading = statsLoading || profileLoading || coursesLoading || enrollmentsLoading || (coursesArr.length > 0 && resourcesLoading);

  // Handle error state
  // Only show resource error if we were actually supposed to load it
  const error =
    statsError ||
    profileError ||
    coursesError ||
    enrollmentsError ||
    ((coursesArr.length > 0 && resourcesError) ? resourcesError : null);
  const errorMessage = error?.message || (error ? "Failed to load dashboard data" : null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600 dark:text-blue-400" />
          <p className="text-muted-foreground dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card className="max-w-md bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 dark:text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Error Loading Dashboard</h3>
            <p className="text-muted-foreground dark:text-gray-400 mb-4">{errorMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 dark:bg-blue-700 text-white rounded hover:bg-blue-700 dark:hover:bg-blue-800"
            >
              Try Again
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If the teacher has no courses, show a friendly message (instead of showing resource API charts)
  if (coursesArr.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[400px] text-center space-y-4">
        <BookOpen className="w-14 h-14 text-gray-400 dark:text-gray-500 mx-auto" />
        <h2 className="text-xl font-semibold text-gray-700 dark:text-white">No Courses Found</h2>
        <p className="text-gray-500 dark:text-gray-400">You don't have any assigned courses yet. Once you are assigned to a course, dashboard analytics and resource charts will appear here.</p>
      </div>
    );
  }

  // Render: responsive layout — mobile 2/row, tablet 2/row, laptop/desktop 4/row
  return (
    <div className="w-full min-w-0 space-y-3 sm:space-y-4 md:space-y-5 lg:space-y-6 p-3 sm:p-4 md:p-5 lg:p-6 xl:p-8 max-w-[1920px] mx-auto">
      {/* Analytics Cards — 2 per row on mobile/tablet, 4 per row on lg (laptop/desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5 lg:gap-6 xl:gap-6">
        <Card className="min-w-0 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md hover:shadow-lg transition-shadow overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 sm:p-4 pb-1.5 sm:pb-2">
            <CardTitle className="text-[11px] sm:text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 leading-tight line-clamp-2">Total Courses</CardTitle>
            <div className="h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            {/* Show actual course count from my-courses API, not dashboard stats */}
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">{processedData?.courses?.length || 0}</div>
            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1 sm:mt-2 flex items-center gap-1">
              <School className="h-3 w-3" />
              Active courses
            </p>
            <div className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
              Total Enrollments:{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {actualEnrollmentCount}
                {
                  (processedData?.stats?.totalEnrollments === 0 && processedData?.totalEnrollmentsActual !== null && (!processedData?.enrollmentApiData || processedData?.enrollmentApiData?.total_enrollments === 0)) ? (
                  <span title="Note: Dashboard API returned 0. Summed from my-courses." className="inline-block ml-1 text-yellow-700 dark:text-yellow-200">*</span>
                ) : null}
                {
                  (processedData?.enrollmentApiData && processedData?.enrollmentApiData?.total_enrollments > 0 && processedData?.stats?.totalEnrollments === 0) ? (
                    <span title="Note: Dashboard API returned 0. Showing count from enrollments API." className="inline-block ml-1 text-green-700 dark:text-green-300">*</span>
                  ) : null
                }
              </span>
            </div>
            {(processedData?.enrollmentApiData && processedData?.enrollmentApiData?.total_enrollments > 0 && processedData?.stats?.totalEnrollments === 0) && (
              <div className="mt-1 text-[10px] sm:text-xs text-green-900 bg-green-100 dark:text-green-100 dark:bg-green-700/30 rounded px-2 py-0.5 sm:py-1">
                <b>Note:</b> Enrollments API shows {processedData?.enrollmentApiData?.total_enrollments}.
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="min-w-0 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md hover:shadow-lg transition-shadow overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 sm:p-4 pb-1.5 sm:pb-2">
            <CardTitle className="text-[11px] sm:text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 leading-tight line-clamp-2">Total Students</CardTitle>
            <div className="h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
              <Users className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">{actualUniqueStudentCount}</div>
            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1 sm:mt-2 flex items-center gap-1">
              <Users className="h-3 w-3" />
              Enrolled students
            </p>
            <div className="mt-0.5 sm:mt-1 text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">
              Total Enrollments:{" "}
              <span className="font-semibold text-gray-900 dark:text-white">
                {actualEnrollmentCount}
                {
                  (processedData?.stats?.totalEnrollments === 0 && processedData?.totalEnrollmentsActual !== null && (!processedData?.enrollmentApiData || processedData?.enrollmentApiData?.total_enrollments === 0)) ? (
                    <span
                      title="Note: Dashboard API returned 0. Summed from my-courses."
                      className="inline-block ml-2 text-yellow-700 dark:text-yellow-200"
                    >
                      *
                    </span>
                  ) : null
                }
              </span>
            </div>
            {(processedData?.enrollmentApiData && processedData?.enrollmentApiData?.total_enrollments > 0 && processedData?.stats?.totalEnrollments === 0) && (
              <div className="mt-1 text-[10px] sm:text-xs text-green-900 bg-green-100 dark:text-green-100 dark:bg-green-700/30 rounded px-2 py-0.5 sm:py-1">
                <b>Note:</b> Enrollments API shows {processedData?.enrollmentApiData?.total_enrollments}.
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="min-w-0 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md hover:shadow-lg transition-shadow overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 sm:p-4 pb-1.5 sm:pb-2">
            <CardTitle className="text-[11px] sm:text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 leading-tight line-clamp-2">Average Score</CardTitle>
            <div className="h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
              <Target className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">{processedData?.stats?.averageScore?.toFixed(1) || 0}%</div>
            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1 sm:mt-2 flex items-center gap-1">
              <BarChart3 className="h-3 w-3" />
              Across assessments
            </p>
          </CardContent>
        </Card>
        <Card className="min-w-0 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md hover:shadow-lg transition-shadow overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 sm:p-4 pb-1.5 sm:pb-2">
            <CardTitle className="text-[11px] sm:text-xs md:text-sm font-medium text-gray-600 dark:text-gray-400 leading-tight line-clamp-2">Resource Completion Rate</CardTitle>
            <div className="h-8 w-8 sm:h-9 sm:w-9 lg:h-10 lg:w-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-600" />
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 pt-0">
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">{processedData?.resourceCompletionRate?.toFixed(1) || 0}%</div>
            <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1 sm:mt-2 flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3" />
              Resource completions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts — 1 col mobile/tablet, 2 cols lg+ (laptop/desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 md:gap-5 lg:gap-6 xl:gap-6 min-w-0">
        <Card className="min-w-0 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md overflow-hidden">
          <CardHeader className="border-b border-gray-100 dark:border-gray-700 px-3 py-3 sm:px-4 sm:py-4 lg:px-6 lg:py-4">
            <CardTitle className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Enrollment Trends</CardTitle>
            <CardDescription className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Monthly enrollment distribution</CardDescription>
          </CardHeader>
          <CardContent className="pt-3 sm:pt-4 lg:pt-6 px-3 sm:px-4 lg:px-6 pb-3 sm:pb-4 lg:pb-6">
            {(processedData?.studentPerformanceData && processedData?.studentPerformanceData?.length > 0) ? (
              <div className="w-full min-h-[200px] h-[220px] min-[480px]:h-[240px] sm:h-[260px] md:h-[280px] lg:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={processedData?.studentPerformanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 10 }} />
                    <YAxis stroke="#6b7280" allowDecimals={false} tick={{ fontSize: 10 }} width={28} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                        fontSize: "12px"
                      }}
                    />
                    <Bar dataKey="enrollments" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[220px] sm:h-[260px] lg:h-[300px] text-gray-400 dark:text-gray-500">
                <BarChart3 className="w-10 h-10 sm:w-12 sm:h-12 mb-2 sm:mb-3 opacity-50" />
                <p className="text-xs sm:text-sm">No enrollment data available yet</p>
              </div>
            )}
          </CardContent>
        </Card>
        <Card className="min-w-0 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md overflow-hidden">
          <CardHeader className="border-b border-gray-100 dark:border-gray-700 px-3 py-3 sm:px-4 sm:py-4 lg:px-6 lg:py-4">
            <CardTitle className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">Top Resource Completions</CardTitle>
            <CardDescription className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Top 5 resources by total completions
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-3 sm:pt-4 lg:pt-6 px-3 sm:px-4 lg:px-6 pb-3 sm:pb-4 lg:pb-6">
            {(processedData?.resourceCompletionsChart && processedData?.resourceCompletionsChart?.length > 0) ? (
              <div className="w-full min-h-[200px] h-[220px] min-[480px]:h-[240px] sm:h-[260px] md:h-[280px] lg:h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={processedData?.resourceCompletionsChart} margin={{ bottom: 50, left: 0, right: 0, top: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="name"
                      stroke="#6b7280"
                      tick={{ fontSize: 9 }}
                      interval={0}
                      angle={-40}
                      textAnchor="end"
                      height={64}
                    />
                    <YAxis stroke="#6b7280" allowDecimals={false} tick={{ fontSize: 10 }} width={28} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                        fontSize: "12px"
                      }}
                      cursor={{ fill: "rgba(99, 102, 241, 0.1)" }}
                    />
                    <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[220px] sm:h-[260px] lg:h-[300px] text-gray-400 dark:text-gray-500">
                <TrendingUp className="w-10 h-10 sm:w-12 sm:h-12 mb-2 sm:mb-3 opacity-50" />
                <p className="text-xs sm:text-sm">No resource completions yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Struggling Students & Top Students - Commented out (APIs disabled) */}
      {/*
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
          <CardHeader className="border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Students Needing Attention</CardTitle>
                <CardDescription className="text-gray-500 dark:text-gray-400">Top struggling students</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {strugglingStudents.length > 0 ? (
              <div className="space-y-3">
                {strugglingStudents.map((student) => (
                  <div key={student.student_id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-red-300 dark:hover:border-red-600 hover:bg-red-50/30 dark:hover:bg-red-900/20 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{student.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{student.email}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                        student.risk_level === 'HIGH' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 border border-yellow-200 dark:border-yellow-800'
                      }`}>
                        {student.risk_level}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Completion</p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{student.metrics.lesson_completion_rate?.toFixed(1) || 0}%</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Avg Score</p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{student.metrics.average_assessment_score?.toFixed(1) || 0}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-center">
                <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-3">
                  <Users className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">No struggling students detected</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">All students are performing well!</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
          <CardHeader className="border-b border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                <Award className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Top Performing Students</CardTitle>
                <CardDescription className="text-gray-500 dark:text-gray-400">Your best students</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {topStudents.length > 0 ? (
              <div className="space-y-3">
                {topStudents.map((student) => (
                  <div key={student.student_id} className="border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 bg-emerald-50/50 dark:bg-emerald-900/20 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{student.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Top performer</p>
                      </div>
                      <div className="h-8 w-8 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                        <Award className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white dark:bg-gray-700 rounded-lg p-2 border border-emerald-100 dark:border-emerald-800">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Completion</p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{student.lesson_completion_rate?.toFixed(1) || 0}%</p>
                      </div>
                      <div className="bg-white dark:bg-gray-700 rounded-lg p-2 border border-emerald-100 dark:border-emerald-800">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Overall Score</p>
                        <p className="font-semibold text-sm text-gray-900 dark:text-white">{student.overall_score?.toFixed(1) || 0}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-center">
                <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-3">
                  <Award className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">No top students yet</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Performance data will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      */}
    </div>
  );
}