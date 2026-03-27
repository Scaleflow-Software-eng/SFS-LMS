"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Loader2, AlertCircle, Eye, Users, DollarSign, Calendar, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

interface Enrollment {
  id: string
  student_id: string
  course_id: string
  payment_status: string
  currency_symbol: string
  created_at: string
  expires_at: string
  discount_applied: number
  enrolled_at: string
  price_paid: number | null
  status: string
  profiles: {
    id: string
    role: string
    email: string
    country: string
    timezone: string
    image_url: string | null
    last_name: string
    mobile_no: string
    role_type: string | null
    first_name: string
    updated_at: string
    learning_goals: string[]
    languages_mastered: string[] | null
    teaching_experience: number | null
    languages_interested: string[]
  }
  course?: {
    id: string
    title: string
    description?: string
  }
}

interface AggregatedStudent {
  id: string
  first_name: string
  last_name?: string
  email: string
  image_url?: string
  courses: {
    course_id: string
    course_title?: string
    enrollment_date: string
    payment_status: string
    status: string
    currency_symbol: string
    enrollment_id: string
  }[]
}

export default function EnrolledStudentsPage() {
  const router = useRouter()
  const [students, setStudents] = useState<AggregatedStudent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [totalEnrollments, setTotalEnrollments] = useState(0)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all")

  // Derive unique courses list from aggregated students — no extra state needed
  const courseOptions = useMemo(() => {
    const map = new Map<string, string>()
    for (const student of students) {
      for (const course of student.courses) {
        if (course.course_id && !map.has(course.course_id)) {
          map.set(course.course_id, course.course_title ?? "Untitled Course")
        }
      }
    }
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }))
  }, [students])

  // Single memo handles both search and course filter
  const filteredStudents = useMemo(() => {
    const search = searchTerm.toLowerCase()
    return students.filter((student) => {
      // Course filter: keep student only if they have the selected course
      const matchesCourse =
        selectedCourseId === "all" ||
        student.courses.some((c) => c.course_id === selectedCourseId)

      if (!matchesCourse) return false

      // Search filter: name, email, or course title
      if (!search) return true
      return (
        student.first_name?.toLowerCase().includes(search) ||
        student.last_name?.toLowerCase().includes(search) ||
        student.email?.toLowerCase().includes(search) ||
        student.courses.some((c) => c.course_title?.toLowerCase().includes(search))
      )
    })
  }, [students, searchTerm, selectedCourseId])

  useEffect(() => {
    fetchEnrolledStudents()
  }, [])

  const fetchEnrolledStudents = async () => {
    try {
      setLoading(true)
      setError("")

      const token = localStorage.getItem("access_token")
      if (!token) {
        setError("No access token found. Please login again.")
        return
      }

      const coursesResponse = await fetch(`${API_BASE_URL}/teacher/my-courses`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!coursesResponse.ok) {
        if (coursesResponse.status === 401 || coursesResponse.status === 403) {
          setError("Unauthorized access. Please login again.")
        } else {
          const data = await coursesResponse.json().catch(() => null)
          setError(data?.detail || "Failed to fetch courses")
        }
        return
      }

      const coursesData = await coursesResponse.json()
      const courses = coursesData.courses || coursesData || []

      if (courses.length === 0) {
        setStudents([])
        setTotalEnrollments(0)
        return
      }

      const allEnrollments: Array<Enrollment & { course: any }> = []

      await Promise.all(
        courses.map(async (course: any) => {
          try {
            const [courseDetailsResponse, enrollmentsResponse] = await Promise.all([
              fetch(`${API_BASE_URL}/courses/${course.id}`, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              }),
              fetch(`${API_BASE_URL}/teacher/course/${course.id}/enrollments`, {
                method: "GET",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
                },
              }),
            ])

            const courseDetails = courseDetailsResponse.ok
              ? (await courseDetailsResponse.json().then((d) => d.course || d)) ?? course
              : course

            if (enrollmentsResponse.ok) {
              const enrollmentsData = await enrollmentsResponse.json()
              const enrollments: Enrollment[] = enrollmentsData.enrollments || enrollmentsData || []
              enrollments.forEach((enrollment) => {
                allEnrollments.push({ ...enrollment, course: courseDetails })
              })
            }
          } catch (err) {
            console.error(`Error fetching enrollments for course ${course.id}:`, err)
          }
        })
      )

      setTotalEnrollments(allEnrollments.length)

      const studentMap: Record<string, AggregatedStudent> = {}

      for (const enrollment of allEnrollments) {
        const profile = enrollment.profiles
        if (!profile?.email) continue

        if (!studentMap[profile.email]) {
          studentMap[profile.email] = {
            id: profile.id || enrollment.student_id,
            first_name: profile.first_name || "Unknown",
            last_name: profile.last_name || "",
            email: profile.email,
            image_url: profile.image_url ?? undefined,
            courses: [],
          }
        }

        studentMap[profile.email].courses.push({
          course_id: enrollment.course_id,
          course_title: enrollment.course?.title || enrollment.course?.name || "Unknown Course",
          enrollment_date: enrollment.enrolled_at || enrollment.created_at,
          payment_status: enrollment.payment_status || "unknown",
          status: enrollment.status || "active",
          currency_symbol: enrollment.currency_symbol || "USD",
          enrollment_id: enrollment.id,
        })
      }

      setStudents(Object.values(studentMap))
    } catch (err: any) {
      console.error("Error fetching enrolled students:", err)
      setError("Failed to fetch students. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    } catch {
      return dateString
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return (
          <Badge variant="outline" className="bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 border-green-300">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        )
      case "inactive":
      case "expired":
        return (
          <Badge variant="outline" className="bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400 border-red-300">
            <XCircle className="w-3 h-3 mr-1" />
            {status}
          </Badge>
        )
      default:
        return <Badge variant="outline" className={undefined}>{status}</Badge>
    }
  }

  const getPaymentStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return (
          <Badge variant="outline" className="bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 border-green-300">
            Paid
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="outline" className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400 border-yellow-300">
            Pending
          </Badge>
        )
      case "failed":
        return (
          <Badge variant="outline" className="bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400 border-red-300">
            Failed
          </Badge>
        )
      default:
        return <Badge variant="outline" className={undefined}>{status}</Badge>
    }
  }

  const activeEnrollmentsCount = useMemo(
    () =>
      students.reduce(
        (count, student) =>
          count + student.courses.filter((c) => c.status === "active").length,
        0
      ),
    [students]
  )

  return (
    <div className="max-w-8xl mx-auto p-1 space-y-1">
      <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-gray-900 dark:text-white">Students Enrolled in Your Courses</CardTitle>
            <div className="flex items-center gap-6">
              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search by student name..."
                  className="w-58 px-3 py-1.5 rounded border border-blue-200 dark:border-blue-700 bg-white dark:bg-blue-950 text-blue-900 dark:text-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm placeholder:text-blue-400"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  aria-label="Search students by name"
                />
                <svg
                  className="absolute right-3 top-1.5 w-4 h-4 text-blue-400 pointer-events-none"
                  fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>

              {/* Course filter dropdown */}
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="px-3 py-1.5 rounded border border-blue-200 dark:border-blue-700 bg-white dark:bg-blue-950 text-blue-900 dark:text-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm"
                aria-label="Filter by course"
              >
                <option value="all">All Courses</option>
                {courseOptions.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>

              {/* Total enrollments */}
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <div className="flex items-center gap-2">
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Total</p>
                  <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{totalEnrollments}</p>
                </div>
              </div>

              {/* Active enrollments */}
              <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                <div className="flex items-center gap-2">
                  <p className="text-xs text-green-600 dark:text-green-400 font-medium">Active</p>
                  <p className="text-lg font-bold text-green-700 dark:text-green-300">{activeEnrollmentsCount}</p>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-gray-500 dark:text-gray-400" />
              <span className="ml-3 text-gray-700 dark:text-gray-300">Loading students...</span>
            </div>
          ) : error ? (
            <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={fetchEnrolledStudents} className="ml-auto">
                Try Again
              </Button>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
              <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No students enrolled</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                No students have enrolled in your courses yet.
              </p>
            </div>
          ) : (
            <div className="w-full" style={{ maxWidth: "100%", overflow: "visible" }}>
              <div className="overflow-x-auto" style={{ maxHeight: 600, minHeight: 0 }}>
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50 dark:bg-gray-700">
                      <TableHead className="text-gray-700 dark:text-gray-300">Student</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Course(s)</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Enrollment Dates</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Payment Status</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-300">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => {
                      // When a specific course is selected, only show that course's row data
                      const visibleCourses =
                        selectedCourseId === "all"
                          ? student.courses
                          : student.courses.filter((c) => c.course_id === selectedCourseId)

                      return (
                        <TableRow
                          key={student.email}
                          className="hover:bg-gray-50/50 dark:hover:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700"
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-9 w-9">
                                {student.image_url ? (
                                  <AvatarImage src={student.image_url} alt={`${student.first_name} ${student.last_name}`} />
                                ) : (
                                  <AvatarFallback className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                                    {(student.first_name?.[0] || "?") + (student.last_name?.[0] || "")}
                                  </AvatarFallback>
                                )}
                              </Avatar>
                              <div>
                                <span className="font-semibold text-gray-900 dark:text-white">
                                  {student.first_name} {student.last_name}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-gray-700 dark:text-gray-300 font-medium">
                              {visibleCourses.map((course, idx) => (
                                <span key={course.course_id}>
                                  {idx > 0 ? ", " : ""}
                                  {course.course_title || "—"}
                                </span>
                              ))}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              {visibleCourses.map((course) => (
                                <div key={course.course_id} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                  <Calendar className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                                  <span>{formatDate(course.enrollment_date)}</span>
                                </div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {visibleCourses.map((course) => (
                                <span key={course.enrollment_id}>{getPaymentStatusBadge(course.payment_status)}</span>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {visibleCourses.map((course) => (
                                <span key={course.enrollment_id}>{getStatusBadge(course.status)}</span>
                              ))}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}