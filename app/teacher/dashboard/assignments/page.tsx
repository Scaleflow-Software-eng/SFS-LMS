"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Plus,
  Eye,
  Loader2,
  AlertCircle,
  FileText,
  Clock,
  BookOpen,
  Target,
  Award,
  BarChart3,
  Trash2,
  Edit,
  CheckCircle,
  X,
  Globe,
  EyeOff,
  Copy
} from "lucide-react"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

interface Assessment {
  id: string
  title: string
  description?: string
  course_id: string
  level: string
  duration: number
  total_score: number
  passing_score: number
  created_by?: string
  status?: string
  is_published?: boolean
  created_at?: string
  updated_at?: string
  published_at?: string
  unpublished_at?: string
  published_by?: string
  questions?: Question[]
}

interface Question {
  id?: string
  type?: string
  text?: string
  audio_url?: string
  marks?: number
  choices?: Choice[]
  correct_answer?: string
  explanation?: string
  [key: string]: any
}

interface Choice {
  id?: string
  text?: string
  is_correct?: boolean
  [key: string]: any
}

interface Course {
  id: string
  title: string
  teacher?: { id?: string; teacher_id?: string; user_id?: string }
  instructor?: { id?: string; instructor_id?: string; user_id?: string }
  teacher_id?: string
  instructor_id?: string
  created_by?: string
}

/** Get teacher/instructor user id from a course (for fallback filter). */
function getCourseTeacherId(c: Course): string | null {
  if (!c) return null
  if (typeof c.teacher_id === "string" && c.teacher_id) return c.teacher_id
  if (typeof c.instructor_id === "string" && c.instructor_id) return c.instructor_id
  if (typeof c.created_by === "string" && c.created_by) return c.created_by
  const t = c.teacher
  const i = c.instructor
  if (t && typeof t === "object") {
    const id = (t as any).id ?? (t as any).teacher_id ?? (t as any).user_id
    if (id != null) return String(id)
  }
  if (i && typeof i === "object") {
    const id = (i as any).id ?? (i as any).instructor_id ?? (i as any).user_id
    if (id != null) return String(id)
  }
  return null
}

export default function AssignmentsPage() {
  const router = useRouter()
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [selectedCourse, setSelectedCourse] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState("")
  const [publishingId, setPublishingId] = useState<string | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<string>("")
  const [statuses, setStatuses] = useState<string[]>([])

  // Modal state for duplicating an assessment
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false)
  const [assessmentToDuplicate, setAssessmentToDuplicate] = useState<Assessment | null>(null)
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null)

  // For duplicate dialog fields
  const [duplicateTitle, setDuplicateTitle] = useState("")
  const [duplicateCourseId, setDuplicateCourseId] = useState<string>("")
  const [duplicateLevel, setDuplicateLevel] = useState<string>("")

  // Store teacherId for filtering if needed
  const [teacherId, setTeacherId] = useState<string | null>(null)
  // Store teacherCourses for filtering
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([])

  // Fetch statuses (open for extensibility)
  const fetchStatuses = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/statuses`)
      const data = await response.json()
      setStatuses(data.statuses || [])
    } catch (err) {
      console.error("Error fetching statuses:", err)
    }
  }

  // Get teacherId from access token (JWT) – try common backend claims
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token")
      if (token) {
        try {
          const base64Url = token.split(".")[1]
          if (base64Url) {
            const jsonPayload = decodeURIComponent(
              atob(base64Url)
                .split("")
                .map(function (c) {
                  return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
                })
                .join("")
            )
            const payload = JSON.parse(jsonPayload)
            const id =
              payload?.teacher_id ??
              payload?.instructor_id ??
              payload?.id ??
              payload?.user_id ??
              payload?.sub
            setTeacherId(id != null ? String(id) : "")
          } else {
            setTeacherId("")
          }
        } catch (err) {
          setTeacherId("")
        }
      } else {
        setTeacherId("")
      }
    }
  }, [])

  // Fetch all courses
  const fetchCourses = async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
      const response = await fetch(`${API_BASE_URL}/courses`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      })
      if (response.ok) {
        const data = await response.json()
        setCourses(data.courses || [])
      }
    } catch (err) {
      console.error("Error fetching courses:", err)
    }
  }

  // Fetch courses for this teacher (only courses they teach)
  const fetchTeacherCourses = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
    if (!token) {
      setTeacherCourses([])
      return
    }
    const tid = teacherId != null && String(teacherId).trim() !== "" ? String(teacherId) : null
    const headers = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    }
    try {
      let list: Course[] = []

      // 1) Teacher-specific endpoint – backend returns courses for the authenticated teacher (JWT)
      const myRes = await fetch(`${API_BASE_URL}/teacher/my-courses`, { headers })
      if (myRes.ok) {
        const data = await myRes.json()
        const raw = Array.isArray(data) ? data : data.courses || data.data || []
        if (raw.length > 0) {
          const mapped = raw.map((c: any) => ({
            id: c.id,
            title: c.title || c.name || "Untitled",
            ...c,
          }))
          // If we have teacherId and course has teacher info, filter by it; otherwise trust my-courses
          if (tid) {
            const filtered = mapped.filter((c: Course) => {
              const cid = getCourseTeacherId(c)
              if (cid != null) return String(cid) === tid
              return true
            })
            list = filtered.length > 0 ? filtered : mapped
          } else {
            list = mapped
          }
        }
      }

      // 2) Fallback when my-courses is empty and we have teacherId
      if (list.length === 0 && tid) {
        const allRes = await fetch(`${API_BASE_URL}/courses?created_by=${encodeURIComponent(tid)}`, { headers })
        if (allRes.ok) {
          const data = await allRes.json()
          const raw = Array.isArray(data) ? data : data.courses || data.data || []
          if (raw.length > 0) {
            list = raw.filter((c: Course) => {
              const cid = getCourseTeacherId(c)
              return cid != null && String(cid) === tid
            })
          }
        }
      }
      // 3) Fallback: all courses then filter by teacher id
      if (list.length === 0 && tid) {
        const allRes = await fetch(`${API_BASE_URL}/courses`, { headers })
        if (allRes.ok) {
          const data = await allRes.json()
          const raw = Array.isArray(data) ? data : data.courses || data.data || []
          list = raw.filter((c: Course) => {
            const cid = getCourseTeacherId(c)
            return cid != null && String(cid) === tid
          })
        }
      }

      setTeacherCourses(list)
    } catch (err) {
      console.error("Error fetching teacher's courses:", err)
      setTeacherCourses([])
    }
  }

  // Fetch all assessments but filter using teacherCourses after both are present
  const fetchAssessments = async () => {
    try {
      setLoading(true)
      setError("")
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null

      const response = await fetch(`${API_BASE_URL}/assessments`, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      })

      if (!response.ok) {
        throw new Error("Failed to fetch assessments")
      }

      const data = await response.json()
      setAssessments(data.assessments || [])
    } catch (err: any) {
      console.error("Error fetching assessments:", err)
      setError(err?.message || "Failed to fetch assessments")
    } finally {
      setLoading(false)
    }
  }

  // New: Fetch flow - only process after teacherId and all courses are loaded
  useEffect(() => {
    if (!API_BASE_URL) {
      setError("API base URL not set")
      setLoading(false)
      return
    }
    // Courses aren't tied to teacherId
    fetchCourses()
    fetchStatuses()
  }, [])

  // Fetch teacher courses: when teacherId is set or on mount if we have a token (/teacher/my-courses uses JWT)
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
    if (token) fetchTeacherCourses()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherId])

  // Fetch assessments once teacher courses are loaded (so we only show assessments for teacher's courses)
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
    if (!token) return
    fetchAssessments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherCourses.length])

  // Helper
  const isAssessmentPublished = (assessment: Assessment) => {
    if (typeof assessment.is_published === "boolean") return assessment.is_published
    return assessment.status === "published"
  }

  // Show all assessments for courses this teacher teaches (any creator – teacher or admin)
  const teacherCourseIdSet = new Set(teacherCourses.map(c => String(c.id)))
  const teacherAssessments =
    teacherCourses.length === 0
      ? []
      : assessments.filter((assessment) => {
          const cid = assessment.course_id != null ? String(assessment.course_id) : ""
          return teacherCourseIdSet.has(cid)
        })

  // For filters and duplicate modal: use all teacher courses (duplicate can target any of them)
  const coursesWithAssessment = teacherCourses

  // Filter assessments for search/course/status
  const filteredAssessments = teacherAssessments.filter(assessment => {
    const cid = assessment.course_id != null ? String(assessment.course_id) : ""
    const matchesCourse =
      !selectedCourse ||
      selectedCourse === "all-courses" ||
      cid === String(selectedCourse)

    const pubState = isAssessmentPublished(assessment)
    // Handle filter by status (published/unpublished)
    const matchesStatus =
      !selectedStatus ||
      selectedStatus === "all-status" ||
      (selectedStatus === "published" && pubState) ||
      (selectedStatus === "unpublished" && !pubState)

    const matchesSearch =
      assessment.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (assessment.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)
    return matchesCourse && matchesStatus && matchesSearch
  })

  const getCourseTitle = (courseId: string) => {
    const id = String(courseId)
    return teacherCourses.find(c => String(c.id) === id)?.title || courses.find(c => String(c.id) === id)?.title || "Unknown Course"
  }

  const getLevelColor = (level: string) => {
    switch (level.toLowerCase()) {
      case "beginner":
        return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300"
      case "intermediate":
        return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300"
      case "advanced":
        return "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-300"
    }
  }

  const formatDate = (date: string | undefined) => {
    if (!date) return "N/A"
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  // --- Key Rewrite: Use proper POST endpoints for publish/unpublish ---
  const handlePublishToggle = async (assessmentId: string, currentlyPublished: boolean) => {
    try {
      setPublishingId(assessmentId)
      setError("")
      setSuccess("")

      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
      if (!token) {
        setError("Authentication required")
        return
      }

      // Decide API and messages according to current state
      // API: POST /assessments/{id}/publish or POST /assessments/{id}/unpublish
      const url = `${API_BASE_URL}/assessments/${assessmentId}/${currentlyPublished ? "unpublish" : "publish"}`
      const actionName = currentlyPublished ? "unpublish" : "publish"

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      })

      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        let errorMsg =
          (result && result.detail) ||
          `Failed to ${actionName} assessment`
        throw new Error(errorMsg)
      }

      // Use status in response if possible
      // Update in local state
      setAssessments(prev =>
        prev.map(a => {
          if (a.id !== assessmentId) return a
          let status = result.status || (currentlyPublished ? "draft" : "published")
          let is_published = status === "published"
          return {
            ...a,
            status,
            is_published,
            published_at: result.published_at ?? (is_published ? (result.published_at || new Date().toISOString()) : undefined),
            unpublished_at: result.unpublished_at ?? (!is_published ? (result.unpublished_at || new Date().toISOString()) : undefined),
            updated_at: result.updated_at ?? a.updated_at
          }
        })
      )

      const displayStatus = currentlyPublished ? "unpublished" : "published"
      setSuccess(`Assessment ${displayStatus} successfully`)
      setTimeout(() => setSuccess(""), 3000)
    } catch (err: any) {
      console.error("Error toggling publish status:", err)
      setError(err?.message || "Error updating assessment status")
      setTimeout(() => setError(""), 5000)
    } finally {
      setPublishingId(null)
    }
  }

  // Duplicate Assessment using new POST /assessments/{assessment_id}/duplicate endpoint
  const openDuplicateModal = (assessment: Assessment) => {
    setAssessmentToDuplicate(assessment)
    setDuplicateModalOpen(true)
    setDuplicateTitle(assessment.title)
    setDuplicateCourseId(assessment.course_id)
    setDuplicateLevel(assessment.level)
  }

  const closeDuplicateModal = () => {
    setDuplicateModalOpen(false)
    setAssessmentToDuplicate(null)
    setDuplicateTitle("")
    setDuplicateCourseId("")
    setDuplicateLevel("")
  }

  // LEVEL CHOICE NOTE: level is NOT part of the duplicate API payload, but left here UI-wise for user reference/edit
  const handleDuplicate = async () => {
    if (!assessmentToDuplicate) return
    setDuplicatingId(assessmentToDuplicate.id)
    setError("")
    setSuccess("")
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
      if (!token) {
        setError("Authentication required")
        return
      }
      // Use the new API endpoint: POST /assessments/{assessment_id}/duplicate
      // Body: { "target_course_id": "...", "new_title": "..." }
      const url = `${API_BASE_URL}/assessments/${assessmentToDuplicate.id}/duplicate`
      const payload: any = {
        target_course_id: duplicateCourseId,
        new_title: duplicateTitle
      }

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        let errorMsg =
          (result && (result.detail || result.message)) ||
          `Failed to duplicate assessment`
        throw new Error(errorMsg)
      }

      if (result?.id) {
        setSuccess("Assessment duplicated successfully!")
        await fetchAssessments()
        setTimeout(() => setSuccess(""), 3000)
        setTimeout(() => {
          router.push(`/teacher/dashboard/assignments/${result.id}/edit`)
        }, 600)
      } else {
        setSuccess("Assessment duplicated successfully!")
        await fetchAssessments()
        setTimeout(() => setSuccess(""), 3000)
      }
      closeDuplicateModal()
    } catch (err: any) {
      console.error("Error duplicating assessment:", err)
      setError(err?.message || "Error duplicating assessment")
      setTimeout(() => setError(""), 5000)
    } finally {
      setDuplicatingId(null)
    }
  }

  if (loading || teacherId === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading assessments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Assessments</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Create and manage course assessments
                </p>
              </div>
            </div>
            <Button
              onClick={() => router.push("/teacher/dashboard/assignments/create")}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-md rounded-lg whitespace-nowrap"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Assessment
            </Button>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: "Total Assessments",
                count: filteredAssessments.length,
              },
              {
                label: "Published Assessments",
                count: filteredAssessments.filter(isAssessmentPublished).length,
              },
              {
                label: "Unpublished Assessments",
                count: filteredAssessments.filter(
                  (assessment) => !isAssessmentPublished(assessment)
                ).length,
              },
            ].map((metric, idx) => (
              <div
                className="flex items-center justify-between bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-100 dark:border-gray-700 shadow-xs"
                key={metric.label}
              >
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {metric.label}
                  </p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                    {metric.count}
                  </p>
                </div>
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-white" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Filters */}
        <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <CardContent className="p-0">
            <form
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
              onSubmit={e => e.preventDefault()}
              autoComplete="off"
              role="search"
            >
              <div>
                <label htmlFor="assessment-search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search Assessments
                </label>
                <Input
                  id="assessment-search"
                  autoComplete="off"
                  placeholder="Search by title or description..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                />
              </div>
              <div>
                <label htmlFor="course-filter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Filter by Course
                </label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger
                    id="course-filter"
                    className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  >
                    <SelectValue placeholder="All Courses" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-700">
                    <SelectItem value="all-courses" className="bg-white dark:bg-gray-700">All Courses</SelectItem>
                    {coursesWithAssessment?.map(course => (
                      <SelectItem key={course.id} value={course.id} className="bg-white dark:bg-gray-700">
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Filter by Status
                </label>
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger
                    id="status-filter"
                    className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  >
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-700">
                    <SelectItem value="all-status" className="bg-white dark:bg-gray-700">All Statuses</SelectItem>
                    <SelectItem value="published" className="bg-white dark:bg-gray-700">Published</SelectItem>
                    <SelectItem value="unpublished" className="bg-white dark:bg-gray-700">Not Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-green-900 dark:text-green-300">Success</p>
              <p className="text-sm text-green-800 dark:text-green-400">{success}</p>
            </div>
            <button
              onClick={() => setSuccess("")}
              className="ml-auto text-green-600 dark:text-green-400 hover:text-green-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold text-red-900 dark:text-red-300">Error</p>
              <p className="text-sm text-red-800 dark:text-red-400">{error}</p>
            </div>
            <button
              onClick={() => setError("")}
              className="ml-auto text-red-600 dark:text-red-400 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Duplicate Assessment Modal */}
        <Dialog open={duplicateModalOpen} onOpenChange={open => { if (!open) closeDuplicateModal() }}>
          <DialogContent className="bg-white dark:bg-gray-800">
            <DialogHeader className="bg-white dark:bg-gray-800">
              <DialogTitle className="bg-white dark:bg-gray-800">Duplicate Assessment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 bg-white dark:bg-gray-800">
              <div>
                <label htmlFor="duplicate-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title
                </label>
                <Input
                  id="duplicate-title"
                  value={duplicateTitle}
                  onChange={e => setDuplicateTitle(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="duplicate-course" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Course
                </label>
                <Select value={duplicateCourseId} onValueChange={setDuplicateCourseId}>
                  <SelectTrigger id="duplicate-course" className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600">
                    <SelectValue placeholder="Select course" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-700">
                    {coursesWithAssessment?.map(course => (
                      <SelectItem key={course.id} value={course.id} className="bg-white dark:bg-gray-700">
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {/* Optionally could prompt for level as information but it's not sent to the backend duplicate endpoint */}
              <div>
                <label htmlFor="duplicate-level" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Level
                </label>
                <Select value={duplicateLevel} onValueChange={setDuplicateLevel}>
                  <SelectTrigger id="duplicate-level" className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-gray-700">
                    <SelectItem value="Beginner" className="bg-white dark:bg-gray-700">Beginner</SelectItem>
                    <SelectItem value="Intermediate" className="bg-white dark:bg-gray-700">Intermediate</SelectItem>
                    <SelectItem value="Advanced" className="bg-white dark:bg-gray-700">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                onClick={() => closeDuplicateModal()}
                disabled={!!duplicatingId}
              >
                Cancel
              </Button>
              <Button
                className="bg-blue-600 text-white"
                onClick={() => handleDuplicate()}
                disabled={!duplicateTitle || !duplicateCourseId || !!duplicatingId}
              >
                {duplicatingId ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Duplicating...
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Duplicate
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Assessments List – only show assessments for teacher's courses; if no courses, show blank state */}
        {teacherCourses.length === 0 ? (
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="h-16 w-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <BookOpen className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No courses assigned</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center max-w-sm">
                You have no courses assigned yet. Assessments will appear here once you are assigned to courses.
              </p>
            </CardContent>
          </Card>
        ) : filteredAssessments.length === 0 ? (
          <Card className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="h-16 w-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No assessments found</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                {searchTerm || selectedCourse ? "Try adjusting your search or filters" : "Create your first assessment to get started"}
              </p>
              {!searchTerm && !selectedCourse && (
                <Button
                  onClick={() => router.push("/teacher/dashboard/assignments/create")}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Assessment
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredAssessments.map((assessment) => {
              const published = isAssessmentPublished(assessment)
              return (
                <Card
                  key={assessment.id}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
                >
                  <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-b border-gray-200 dark:border-gray-600 pb-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg text-gray-900 dark:text-white leading-tight">
                            {assessment.title}
                          </CardTitle>
                          {typeof published !== "undefined" && (
                            <Badge
                              variant="outline"
                              className={
                                published
                                  ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300"
                                  : "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-300"
                              }
                            >
                              {published ? "Published" : "Draft"}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          {getCourseTitle(assessment.course_id)}
                        </p>
                      </div>
                      <Badge variant="outline" className={getLevelColor(assessment.level)}>
                        {assessment.level}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    {assessment.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {assessment.description}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Duration</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {assessment.duration} min
                          </p>
                        </div>
                      </div>
                      {/* <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Total Marks</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {assessment.total_score}
                          </p>
                        </div>
                      </div> */}
              
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {formatDate(assessment.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 pt-4">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                          onClick={() => router.push(`/teacher/dashboard/assignments/${assessment.id}`)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                        {/* <Button
                          variant="outline"
                          className="flex-1 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                          onClick={() => router.push(`/teacher/dashboard/assignments/${assessment.id}/edit`)}
                        >
                          <Edit className="w-4 h-4 mr-2" />
                          Edit
                        </Button> */}
                        <Button
                          variant="outline"
                          className="border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center"
                          title="Duplicate Assessment"
                          onClick={() => openDuplicateModal(assessment)}
                        >
                          <Copy className="w-4 h-4 mr-2" />
                          Duplicate
                        </Button>
                      </div>
                      <Button
                        variant={published ? "destructive" : "default"}
                        className={`w-full ${
                          published
                            ? "bg-red-500 hover:bg-red-600 text-white"
                            : "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white"
                        }`}
                        onClick={() => handlePublishToggle(assessment.id, published)}
                        disabled={publishingId === assessment.id}
                      >
                        {publishingId === assessment.id ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {published ? "Unpublishing..." : "Publishing..."}
                          </>
                        ) : (
                          <>
                            {published ? (
                              <>
                                <EyeOff className="w-4 h-4 mr-2" />
                                Unpublish
                              </>
                            ) : (
                              <>
                                <Globe className="w-4 h-4 mr-2" />
                                Publish
                              </>
                            )}
                          </>
                        )}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

