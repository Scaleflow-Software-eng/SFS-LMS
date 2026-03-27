"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  Loader2,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  User,
  BookOpen,
  ArrowRight,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

interface Course {
  id: string;
  title: string;
  description?: string;
  language?: string;
  category?: string;
  level?: string;
  is_published?: boolean;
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

interface Teacher {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  mobile_no?: string;
  role?: string;
}

export default function AssignTeacherCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchCourseQuery, setSearchCourseQuery] = useState("");
  const [searchTeacherQuery, setSearchTeacherQuery] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("");
  const [assigning, setAssigning] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      // Fetch courses and teachers in parallel
      const [coursesResponse, teachersResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/courses`, { headers }),
        fetch(`${API_BASE_URL}/admin/users`, { headers }),
      ]);

      if (!coursesResponse.ok) {
        throw new Error(`Failed to fetch courses: ${coursesResponse.status}`);
      }

      if (!teachersResponse.ok) {
        throw new Error(
          `Failed to fetch teachers: ${teachersResponse.status}`
        );
      }

      const coursesData = await coursesResponse.json();
      const teachersData = await teachersResponse.json();

      // Process courses
      let coursesArray: Course[] = [];
      if (Array.isArray(coursesData)) {
        coursesArray = coursesData;
      } else if (coursesData.courses && Array.isArray(coursesData.courses)) {
        coursesArray = coursesData.courses;
      } else if (coursesData.data && Array.isArray(coursesData.data)) {
        coursesArray = coursesData.data;
      }

      // Get current admin user ID to filter admin-created courses
      const adminProfileResponse = await fetch(
        `${API_BASE_URL}/admin/profile`,
        { headers }
      );
      let adminUserId: string | null = null;
      if (adminProfileResponse.ok) {
        const adminProfile = await adminProfileResponse.json();
        adminUserId = adminProfile.id || adminProfile.user?.id;
      }

      // Filter courses created by admin
      const adminCourses = adminUserId
        ? coursesArray.filter((course) => course.created_by === adminUserId)
        : coursesArray;

      setCourses(adminCourses);

      // Process teachers
      const usersArray = teachersData.users || teachersData || [];
      const teachersList = usersArray.filter(
        (user: any) => user.role === "teacher" || user.role === "Teacher"
      );

      setTeachers(teachersList);
    } catch (err: any) {
      console.error("Error fetching data:", err);
      setError(err.message || "Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    if (!searchCourseQuery) return courses;
    const query = searchCourseQuery.toLowerCase();
    return courses.filter(
      (course) =>
        course.title?.toLowerCase().includes(query) ||
        course.description?.toLowerCase().includes(query) ||
        course.language?.toLowerCase().includes(query)
    );
  }, [courses, searchCourseQuery]);

  const filteredTeachers = useMemo(() => {
    if (!searchTeacherQuery) return teachers;
    const query = searchTeacherQuery.toLowerCase();
    return teachers.filter(
      (teacher) =>
        teacher.first_name?.toLowerCase().includes(query) ||
        teacher.last_name?.toLowerCase().includes(query) ||
        teacher.email?.toLowerCase().includes(query)
    );
  }, [teachers, searchTeacherQuery]);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);
  const selectedTeacher = teachers.find((t) => t.id === selectedTeacherId);

  // NEW: helper - check if course is already assigned to a teacher (i.e. not admin)
  const isCourseAlreadyAssigned = !!(
    selectedCourse &&
    selectedCourse.teacher &&
    selectedCourse.teacher.id &&
    selectedCourse.teacher.id !== ""
  );

  // NEW: helper - name of currently assigned teacher (for UI/explanation)
  let assignedTeacherName = "";
  if (selectedCourse?.teacher) {
    assignedTeacherName = `${selectedCourse.teacher.first_name} ${selectedCourse.teacher.last_name}`;
  }

  // Assignment handlers (no longer set error if already assigned)
  const handleAssign = async () => {
    if (!selectedCourseId || !selectedTeacherId) {
      setError("Please select both a course and a teacher.");
      return;
    }

    // Do nothing if already assigned
    if (
      selectedCourse &&
      selectedCourse.teacher &&
      selectedCourse.teacher.id &&
      selectedCourse.teacher.id !== ""
    ) {
      return;
    }

    try {
      setAssigning(true);
      setError(null);
      setSuccess(null);

      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required. Please login again.");
      }
      const url = new URL(`${API_BASE_URL}/courses/assign-to-teacher`);
      url.searchParams.append("course_id", selectedCourseId);
      url.searchParams.append("teacher_uuid", selectedTeacherId);

      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail ||
            errorData.message ||
            `Failed to assign course: ${response.status}`
        );
      }

      const data = await response.json();
      setSuccess(
        `Course "${selectedCourse?.title}" has been successfully assigned to ${selectedTeacher?.first_name} ${selectedTeacher?.last_name}!`
      );

      // Reset selections
      setSelectedCourseId("");
      setSelectedTeacherId("");
      setConfirmDialogOpen(false);

      // Refresh courses to get updated ownership
      setTimeout(() => {
        fetchData();
      }, 1000);
    } catch (err: any) {
      console.error("Error assigning course:", err);
      setError(err.message || "Failed to assign course. Please try again.");
    } finally {
      setAssigning(false);
    }
  };

  const handleConfirmAssign = () => {
    if (!selectedCourseId || !selectedTeacherId) {
      setError("Please select both a course and a teacher.");
      return;
    }
    // Do nothing if already assigned
    if (
      selectedCourse &&
      selectedCourse.teacher &&
      selectedCourse.teacher.id &&
      selectedCourse.teacher.id !== ""
    ) {
      return;
    }
    setConfirmDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading courses and teachers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-blue-600" />
              Assign Courses to Teachers
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Transfer course ownership from admin to teachers
            </p>
          </div>
          <Button onClick={fetchData} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{error}</div>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{success}</div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Courses Section */}
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Select Course
              </CardTitle>
              <CardDescription>
                Choose a course created by admin to assign to a teacher
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search courses..."
                  value={searchCourseQuery}
                  onChange={(e) => setSearchCourseQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Course Selection */}
              <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a course to assign" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px] bg-white dark:bg-gray-800">
                  {filteredCourses.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      {searchCourseQuery ? "No courses found" : "No courses available"}
                    </div>
                  ) : (
                    filteredCourses.map((course) => (
                      <SelectItem key={course.id} value={course.id} className="cursor-pointer">
                        <div className="flex flex-col">
                          <span className="font-medium">{course.title}</span>
                          {course.language && (
                            <span className="text-xs text-gray-500">{course.language}</span>
                          )}
                          {/* Show assigned teacher status */}
                          {course.teacher && course.teacher.id && (
                            <span className="text-xs text-red-500 font-medium">
                              Already assigned
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {/* Selected Course Details */}
              {selectedCourse && (
                <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      {selectedCourse.title}
                    </h3>
                    {selectedCourse.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                        {selectedCourse.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedCourse.language && (
                        <Badge variant="secondary" className="">
                          {selectedCourse.language}
                        </Badge>
                      )}
                      {selectedCourse.level && (
                        <Badge variant="outline" className="">
                          {selectedCourse.level}
                        </Badge>
                      )}
                      {selectedCourse.is_published ? (
                        <Badge
                          variant="default"
                          className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                        >
                          Published
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="">
                          Draft
                        </Badge>
                      )}
                      {/* If a teacher is already assigned, show badge */}
                      {selectedCourse.teacher && selectedCourse.teacher.id && (
                        <Badge
                          variant="outline"
                          className="border-red-500 text-red-600 bg-red-50"
                        >
                          Already assigned
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Course Count */}
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {filteredCourses.length} course
                {filteredCourses.length !== 1 ? "s" : ""} available
              </p>
            </CardContent>
          </Card>

          {/* Teachers Section */}
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-purple-600" />
                Select Teacher
              </CardTitle>
              <CardDescription>
                Choose a teacher to assign the course to
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search teachers..."
                  value={searchTeacherQuery}
                  onChange={(e) => setSearchTeacherQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Teacher Selection */}
              <Select value={selectedTeacherId} onValueChange={setSelectedTeacherId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a teacher" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px] bg-white dark:bg-gray-800">
                  {filteredTeachers.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      {searchTeacherQuery
                        ? "No teachers found"
                        : "No teachers available"}
                    </div>
                  ) : (
                    filteredTeachers.map((teacher) => (
                      <SelectItem
                        key={teacher.id}
                        value={teacher.id}
                        className="cursor-pointer"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {teacher.first_name} {teacher.last_name}
                          </span>
                          <span className="text-xs text-gray-500">
                            {teacher.email}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {/* Selected Teacher Details */}
              {selectedTeacher && (
                <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
                        <User className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {selectedTeacher.first_name} {selectedTeacher.last_name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {selectedTeacher.email}
                        </p>
                        {selectedTeacher.mobile_no && (
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            {selectedTeacher.mobile_no}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Teacher Count */}
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {filteredTeachers.length} teacher
                {filteredTeachers.length !== 1 ? "s" : ""} available
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Assignment Action */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Ready to Assign?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedCourse && selectedTeacher ? (
                    <>
                      {isCourseAlreadyAssigned ? (
                        <>
                          <span className="text-red-600 font-semibold">
                            Already assigned
                          </span>
                        </>
                      ) : (
                        <>
                          Assign <strong>{selectedCourse.title}</strong> to{" "}
                          <strong>
                            {selectedTeacher.first_name}{" "}
                            {selectedTeacher.last_name}
                          </strong>
                          . This will transfer course ownership to the teacher.
                        </>
                      )}
                    </>
                  ) : (
                    "Please select both a course and a teacher to proceed."
                  )}
                </p>
              </div>
              <Button
                onClick={handleConfirmAssign}
                disabled={
                  !selectedCourseId ||
                  !selectedTeacherId ||
                  assigning ||
                  isCourseAlreadyAssigned
                }
                className="ml-4 bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
              >
                {assigning ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Assign Course
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Confirmation Dialog */}
        <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader className="">
              <DialogTitle className="">
                Confirm Course Assignment
              </DialogTitle>
              <DialogDescription className="">
                Are you sure you want to assign this course to the selected
                teacher? This action will transfer course ownership from admin to
                the teacher.
              </DialogDescription>
            </DialogHeader>
            {selectedCourse && selectedTeacher && (
              <div className="space-y-4 py-4">
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Course:
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {selectedCourse.title}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Teacher:
                  </p>
                  <p className="text-sm text-gray-900 dark:text-white">
                    {selectedTeacher.first_name} {selectedTeacher.last_name} (
                    {selectedTeacher.email})
                  </p>
                </div>
                {/* EXTRA: Show alert if already assigned */}
                {isCourseAlreadyAssigned && (
                  <div className="bg-red-50 dark:bg-red-800/30 border border-red-300 dark:border-red-700 rounded-lg p-3">
                    <span className="text-red-700 dark:text-red-300 font-medium">
                      Already assigned
                    </span>
                  </div>
                )}
              </div>
            )}
            <DialogFooter className="">
              <Button
                variant="outline"
                onClick={() => setConfirmDialogOpen(false)}
                disabled={assigning}
                className=""
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssign}
                disabled={assigning || isCourseAlreadyAssigned}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {assigning ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Assigning...
                  </>
                ) : isCourseAlreadyAssigned ? (
                  "Already assigned"
                ) : (
                  "Confirm Assignment"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
