"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Loader2,
  AlertCircle,
  RefreshCw,
  BookOpen,
  ChevronRight,
  Copy,
  Layers,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface Course {
  id: string;
  title: string;
  description?: string;
  language?: string;
  category?: string;
  level?: string;
  is_published?: boolean;
  status?: string;
  created_by?: string;
  created_at?: string;
  instructor?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  teacher?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
}

interface User {
  id: string;
  first_name: string;
  last_name?: string;
  email: string;
  role?: string;
}

export default function DuplicateCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [usersMap, setUsersMap] = useState<Map<string, User>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const fetchUsers = async (token: string): Promise<Map<string, User>> => {
    try {
      const response = await fetch(`${API_BASE_URL}/admin/users`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        console.warn("Failed to fetch users");
        return new Map();
      }
      const data = await response.json();
      const usersArray: User[] = data.users || data || [];
      const userMap = new Map<string, User>();
      usersArray.forEach((user: User) => {
        if (user.id) userMap.set(user.id, user);
      });
      setUsers(usersArray);
      return userMap;
    } catch (err) {
      console.error("Error fetching users:", err);
      return new Map();
    }
  };

  const fetchUsersAndCourses = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const userMap = await fetchUsers(token);
      setUsersMap(userMap);

      const response = await fetch(`${API_BASE_URL}/courses`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setCourses([]);
          return;
        }
        if (response.status === 401 || response.status === 403) {
          throw new Error("Unauthorized access. Please login again.");
        }
        throw new Error(`Failed to fetch courses: ${response.status}`);
      }

      const data = await response.json();
      let coursesArray: Course[] = [];
      if (Array.isArray(data)) {
        coursesArray = data;
      } else if (data.courses && Array.isArray(data.courses)) {
        coursesArray = data.courses;
      } else if (data.data && Array.isArray(data.data)) {
        coursesArray = data.data;
      }

      const coursesWithInstructors = coursesArray.map((course: Course) => {
        if (course.created_by && userMap.has(course.created_by)) {
          const user = userMap.get(course.created_by)!;
          course.instructor = {
            id: user.id,
            first_name: user.first_name || "",
            last_name: user.last_name || "",
            email: user.email || "",
          };
        }
        return course;
      });

      setCourses(coursesWithInstructors);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load courses. Please try again later.";
      setError(message);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getInstructorName = (course: Course) => {
    if (course.instructor) {
      const name = `${course.instructor.first_name || ""} ${course.instructor.last_name || ""}`.trim();
      return name || course.instructor.email || "Unknown";
    }
    if (course.teacher) {
      const name = `${course.teacher.first_name || ""} ${course.teacher.last_name || ""}`.trim();
      return name || course.teacher.email || "Unknown";
    }
    return "Unknown Instructor";
  };

  const getStatus = (course: Course) => {
    if (course.is_published === true || course.status === "published" || course.status === "Published") {
      return "Published";
    }
    return "Draft";
  };

  const searchLower = search.trim().toLowerCase();
  const filteredCourses =
    searchLower === ""
      ? courses
      : courses.filter(
          (c) =>
            (c.title || "").toLowerCase().includes(searchLower) ||
            (c.description || "").toLowerCase().includes(searchLower) ||
            (c.category || "").toLowerCase().includes(searchLower) ||
            getInstructorName(c).toLowerCase().includes(searchLower)
        );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
        <div className="text-center px-4">
          <Loader2 className="mx-auto h-14 w-14 animate-spin text-indigo-600" />
          <p className="mt-5 text-base text-gray-600 dark:text-gray-400">Loading courses...</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">Fetching your course list</p>
        </div>
      </div>
    );
  }

  if (error && courses.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50/40 dark:from-gray-900 dark:to-gray-800 p-4">
        <Card className="max-w-md w-full border border-gray-200 dark:border-gray-700 shadow-xl">
          <CardContent className="p-8 text-center">
            <div className="mx-auto w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
              <AlertCircle className="w-7 h-7 text-red-600 dark:text-red-400" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Couldn't load courses</h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{error}</p>
            <Button
              variant="default"
              onClick={fetchUsersAndCourses}
              className="mt-6 bg-indigo-600 hover:bg-indigo-700"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Hero header - full width */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 dark:from-indigo-800 dark:via-purple-800 dark:to-pink-700">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyem0wLTR2Mkg0NHYtMmgtOHptMC00djJINDR2LTJoLTh6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-white/90 text-sm font-medium mb-2">
                <Copy className="w-4 h-4" />
                <span>Course duplication</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Duplicate Modules & Lessons
              </h1>
              <p className="mt-2 text-lg text-white/90 max-w-xl">
                Select a course to view its content, then copy modules, lessons, or assignments to other courses.
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <Button
                variant="secondary"
                size="default"
                onClick={fetchUsersAndCourses}
                disabled={loading}
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                Refresh list
              </Button>
            </div>
          </div>
          {/* Stats row */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white/20 p-2.5">
                  <Layers className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white/80">Total courses</p>
                  <p className="text-2xl font-bold text-white">{courses.length}</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white/20 p-2.5">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white/80">Available to duplicate</p>
                  <p className="text-2xl font-bold text-white">{courses.length}</p>
                </div>
              </div>
            </div>
            <div className="rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-5 py-4 sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-white/20 p-2.5">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white/80">Instructors linked</p>
                  <p className="text-2xl font-bold text-white">
                    {new Set(courses.map((c) => c.created_by).filter(Boolean)).size}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Card className="border border-gray-200 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800/50 overflow-hidden">
          <CardHeader className="border-b border-gray-100 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-800/80 px-6 py-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  Your courses
                </CardTitle>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Click any course to open it and duplicate its modules, lessons, or assignments
                </p>
              </div>
              <div className="w-full sm:w-72">
                <Input
                  placeholder="Search courses..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 sm:p-8">
            {filteredCourses.length === 0 ? (
              <div className="py-16 sm:py-20 text-center">
                <div className="mx-auto w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                  <BookOpen className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {search.trim() ? "No courses match your search" : "No courses yet"}
                </h3>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                  {search.trim()
                    ? "Try a different search term or clear the search."
                    : "Refresh the page to load courses, or create courses first."}
                </p>
                {search.trim() && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSearch("")}
                    className="mt-4"
                  >
                    Clear search
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredCourses.map((course) => (
                  <Card
                    key={course.id}
                    className="h-full flex flex-col transition-all duration-200 hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-700 border-gray-200 dark:border-gray-700 overflow-hidden"
                  >
                    <Link
                      href={`/admin/dashboard/createCourses/duplicate/${course.id}`}
                      className="flex-1 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset rounded-t-lg"
                    >
                      <div className="p-5 sm:p-6 flex-1">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="min-w-0 flex-1">
                            <CardTitle className="text-base font-semibold text-gray-900 dark:text-white line-clamp-2 flex items-center gap-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                              <BookOpen className="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                              <span className="truncate">{course.title || "Untitled Course"}</span>
                            </CardTitle>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          {course.category && (
                            <Badge variant="secondary" className="text-xs font-medium">
                              {course.category}
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className={`text-xs font-medium ${
                              getStatus(course) === "Published"
                                ? "border-emerald-200 text-emerald-700 dark:border-emerald-700 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-900/20"
                                : "border-amber-200 text-amber-700 dark:border-amber-700 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-900/20"
                            }`}
                          >
                            {getStatus(course)}
                          </Badge>
                        </div>
                        {course.description ? (
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">
                            {course.description}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-500 dark:text-gray-500 italic mb-3">No description</p>
                        )}
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-100 dark:border-gray-700">
                          <User className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{getInstructorName(course)}</span>
                        </div>
                      </div>
                    </Link>
                    <div className="px-5 pb-4 pt-0 flex items-center gap-2 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30">
                      <Button
                        variant="default"
                        size="sm"
                        className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                        asChild
                      >
                        <Link href={`/admin/dashboard/createCourses/duplicate/${course.id}`}>
                          <Copy className="w-4 h-4 mr-1.5" />
                          Duplicate
                        </Link>
                      </Button>
                      <Button variant="ghost" size="sm" className="text-gray-600 dark:text-gray-400" asChild>
                        <Link href={`/admin/dashboard/createCourses/duplicate/${course.id}`}>
                          View
                        </Link>
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
