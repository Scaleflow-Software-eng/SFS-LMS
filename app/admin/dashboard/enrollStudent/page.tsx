"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import {
  Loader2,
  UserPlus,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Plus,
  Search,
  RefreshCw,
  ArrowRight,
  User,
  Users,
  Trash2,
  Award,
  Eye,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

interface User {
  id: string
  name: string
  email: string
}

interface Course {
  id: string
  title: string
  description?: string
  language?: string
  level?: string
}

type CertificateStatus = "none" | "generatable" | "viewable" | "loading" | "error"

export default function EnrollStudentPage() {
  const router = useRouter()

  // Main state
  const [users, setUsers] = useState<User[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedUserId, setSelectedUserId] = useState("")
  const [selectedCourseId, setSelectedCourseId] = useState("")
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)
  const [unenrolling, setUnenrolling] = useState(false)
  const [checkingEnrollment, setCheckingEnrollment] = useState(false)

  // messages / dialogs
  const [success, setSuccess] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [unenrollDialogOpen, setUnenrollDialogOpen] = useState(false)

  // searches & filters
  const [searchUser, setSearchUser] = useState("")
  const [searchCourse, setSearchCourse] = useState("")

  // enrollment info
  const [isEnrolled, setIsEnrolled] = useState(false)
  const [enrollmentId, setEnrollmentId] = useState<string | null>(null)
  const [lastUserEnrollments, setLastUserEnrollments] = useState<any[]>([])
  const [lastCourseEnrollments, setLastCourseEnrollments] = useState<any[]>([])

  // unenroll target
  const [studentToUnenroll, setStudentToUnenroll] = useState<{
    id: string
    enrollment_id: string
    name: string
    email: string
  } | null>(null)

  // Certificate status
  const [certificateStatus, setCertificateStatus] = useState<CertificateStatus>("none")
  const [certificateError, setCertificateError] = useState<string | null>(null)
  const [certificateUrl, setCertificateUrl] = useState<string | null>(null)

  // mounted ref to avoid updating state after unmount
  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  /* -------------------------
     Utilities: safe parse + error parser
     ------------------------- */
  async function safeParseJson(response: Response | null) {
    if (!response) return {}
    try {
      return await response.json()
    } catch {
      try {
        const text = await response.text()
        return text || {}
      } catch {
        return {}
      }
    }
  }

  function parseError(data: any) {
    if (!data) return "Unknown error"
    if (typeof data === "string") return data
    if (data.message && typeof data.message === "string") return data.message
    if (data.detail) {
      if (typeof data.detail === "string") return data.detail
      if (Array.isArray(data.detail))
        return data.detail
          .map((d: any) => {
            if (typeof d === "string") return d
            if (d.msg) return d.msg
            if (d.message) return d.message
            return JSON.stringify(d)
          })
          .join(", ")
      if (data.detail.msg) return data.detail.msg
    }
    if (data.error) return typeof data.error === "string" ? data.error : JSON.stringify(data.error)
    return JSON.stringify(data)
  }

  /* -------------------------
     fetchData: load users and courses (supports abort)
     ------------------------- */
  const fetchData = async () => {
      setLoading(true)
      setError(null)
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
        : ""
      if (!token) {
      setError("Authentication required. Please login again.")
      setLoading(false)
      return
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      accept: "application/json",
      }

    const controller = new AbortController()
    try {
      const [usersResponse, coursesResponse] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/users`, {
          headers,
          signal: controller.signal,
        }),
        fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses`, {
          headers,
          signal: controller.signal,
        }),
      ])

      if (!isMountedRef.current) return

      if (!usersResponse.ok) {
        const d = await safeParseJson(usersResponse)
        throw new Error(parseError(d))
      }
      if (!coursesResponse.ok) {
        const d = await safeParseJson(coursesResponse)
        throw new Error(parseError(d))
      }

      const usersData = await safeParseJson(usersResponse)
      const coursesData = await safeParseJson(coursesResponse)

      const allUsers = Array.isArray(usersData.users)
        ? usersData.users
        : Array.isArray(usersData)
        ? usersData
        : []

      const students = allUsers.filter((user: any) => 
        (user.role || "").toString().toLowerCase() === "student" ||
        (user.role || "").toString().toLowerCase() === "learner"
      )

      const mapped = students.map((user: any) => ({
        id: user.id || user.uuid,
        name:
          `${user.first_name || ""} ${user.last_name || ""}`.trim() ||
          user.name ||
          user.email ||
          "Student",
        email: user.email || "",
      }))

      const coursesArray = Array.isArray(coursesData.courses)
        ? coursesData.courses
        : Array.isArray(coursesData)
        ? coursesData
        : []

      if (isMountedRef.current) {
        setUsers(mapped)
      setCourses(coursesArray)
      }
    } catch (err: any) {
      if (isMountedRef.current) {
      setError(err.message || "Failed to load data. Please try again.")
      }
    } finally {
      if (isMountedRef.current) setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* -------------------------
     Filters (search)
     ------------------------- */
  const filteredUsers = useMemo(() => {
    if (!searchUser) return users
    const q = searchUser.toLowerCase()
    return users.filter(
      (u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
    )
  }, [users, searchUser])

  const filteredCourses = useMemo(() => {
    if (!searchCourse) return courses
    const q = searchCourse.toLowerCase()
    return courses.filter(
      (c) =>
        c.title?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        (c.language || "").toLowerCase().includes(q)
    )
  }, [courses, searchCourse])

  const selectedStudent = users.find((u) => u.id === selectedUserId)
  const selectedCourse = courses.find((c) => c.id === selectedCourseId)

  // CERTIFICATE STATUS FETCHING
  // If a student is enrolled and enrollmentId known, check cert status
  useEffect(() => {
    // Reset
    setCertificateStatus("none")
    setCertificateUrl(null)
    setCertificateError(null)
    if (isEnrolled && enrollmentId) {
      let ignore = false
      const doCheck = async () => {
        setCertificateStatus("loading")
        setCertificateError(null)
        try {
          // The endpoints for checking if certificate exists may vary.
          // We'll attempt to GET /certificates/{enrollment_id} to check if it exists.
          // You may need to change this if your backend differs.
          const token =
            typeof window !== "undefined"
              ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
              : null

          const resp = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/certificates/${enrollmentId}`, {
            method: "GET",
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
              "Content-Type": "application/json",
              accept: "application/json",
            },
          })

          if (ignore) return;
          if (resp.ok) {
            // Certificate found; show "View"
            setCertificateStatus("viewable")
            setCertificateUrl(`/view/${enrollmentId}`)
          } else if (resp.status === 404) {
            // Not found; allow generate
            setCertificateStatus("generatable")
            setCertificateUrl(`/generate/${enrollmentId}`)
          } else {
            setCertificateStatus("error")
            setCertificateError("Unable to check certificate status.")
          }
        } catch (err: any) {
          if (ignore) return;
          setCertificateStatus("error")
          setCertificateError("Unable to check certificate status.")
        }
      }
      doCheck()
      return () => { ignore = true }
    }
  }, [isEnrolled, enrollmentId])

  /* -------------------------
     Enrollment status check
     - Cancels in-flight fetches using AbortController
     - Guards against setting state after unmount
     ------------------------- */
  useEffect(() => {
    console.log("🔄 Enrollment check useEffect triggered:", {
      selectedUserId,
      selectedCourseId,
      hasBoth: !!(selectedUserId && selectedCourseId)
    })

    if (!selectedUserId || !selectedCourseId) {
      if (isMountedRef.current) {
        setIsEnrolled(false)
        setEnrollmentId(null)
        setLastUserEnrollments([])
        setLastCourseEnrollments([])
        setCheckingEnrollment(false)
      }
      return
    }

    let controller = new AbortController()
    let cancelled = false

    const checkEnrollmentStatus = async () => {
      console.log("🔍 Starting enrollment check for:", { selectedUserId, selectedCourseId })
      try {
        if (isMountedRef.current && !cancelled) {
          setCheckingEnrollment(true)
          setIsEnrolled(false)
          setEnrollmentId(null)
          setLastUserEnrollments([])
          setLastCourseEnrollments([])
          setError(null)
        }

        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
            : ""
        if (!token) {
          if (isMountedRef.current && !cancelled) setCheckingEnrollment(false)
          return
        }

        const headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          accept: "application/json",
        }

        let enrollmentFound = false
        let foundEnrollmentId: string | null = null
        let userEnrollments: any[] = []
        let courseEnrollments: any[] = []

        // Try admin enrollments endpoint first (get all enrollments)
        try {
          const adminEnrollmentsUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/admin/enrollments`
          console.log("📡 Fetching admin enrollments from:", adminEnrollmentsUrl)
          
          const adminResp = await fetch(adminEnrollmentsUrl, { headers, signal: controller.signal })

          if (cancelled) return

          console.log("📥 Admin enrollments response status:", adminResp.status, adminResp.ok)

          const data = await safeParseJson(adminResp)
          console.log("📦 Admin enrollments raw data:", data)
          
          if (adminResp.ok) {
            const allEnrollments = Array.isArray(data) ? data : data.enrollments || data.data || []
            console.log("📋 Processed admin enrollments:", allEnrollments.length, "items")
            
            // Filter for the specific user
            userEnrollments = allEnrollments.filter((enr: any) => {
              const userId = enr.user_id || enr.user?.id || enr.student_id || enr.user_id
              return userId?.toString() === selectedUserId?.toString()
            })
            console.log("👤 User-specific enrollments:", userEnrollments.length, "items")
            
            if (isMountedRef.current && !cancelled) setLastUserEnrollments(userEnrollments)

            // Check if user is enrolled in the selected course
            const enrollment = userEnrollments.find((enr: any) => {
              const courseId = enr.course_id || enr.course?.id || enr.courses?.id
              const matches = courseId?.toString() === selectedCourseId?.toString()
              console.log("🔍 Checking enrollment:", {
                enrollmentCourseId: courseId,
                selectedCourseId,
                matches,
                enrollment: enr
              })
              return matches
            })
            
            if (enrollment) {
              enrollmentFound = true
              // Try multiple possible fields for enrollment ID
              foundEnrollmentId = 
                enrollment.id || 
                enrollment.enrollment_id || 
                enrollment.enrollment?.id ||
                enrollment.enrollmentId ||
                null
              if (foundEnrollmentId) {
                foundEnrollmentId = foundEnrollmentId.toString()
              }
              console.log("✅ Found enrollment in admin enrollments:", {
                enrollment,
                foundEnrollmentId,
                allFields: {
                  id: enrollment.id,
                  enrollment_id: enrollment.enrollment_id,
                  enrollment: enrollment.enrollment,
                }
              })
            } else {
              console.log("❌ No matching enrollment found in admin enrollments")
            }
          } else {
            console.warn("⚠️ Admin enrollments API returned non-OK status:", adminResp.status)
          }
        } catch (err) {
          if (cancelled) return
          console.error("❌ Error fetching admin enrollments:", err)
        }

        // If not found, try teacher course enrollments endpoint (might work for admin too)
        if (!enrollmentFound && !cancelled) {
          try {
            const courseUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/teacher/course/${selectedCourseId}/enrollments`
            console.log("📡 Fetching course enrollments from:", courseUrl)
            
            const courseResp = await fetch(courseUrl, { headers, signal: controller.signal })

            if (cancelled) return

            console.log("📥 Course enrollments response status:", courseResp.status, courseResp.ok)

            const data = await safeParseJson(courseResp)
            console.log("📦 Course enrollments raw data:", data)
            
            if (courseResp.ok) {
              courseEnrollments = Array.isArray(data) ? data : data.enrollments || data.data || []
              console.log("📋 Processed course enrollments:", courseEnrollments.length, "items")
              
              if (isMountedRef.current && !cancelled) setLastCourseEnrollments(courseEnrollments)

              const enrollment = courseEnrollments.find((enr: any) => {
                const userId = enr.user_id || enr.user?.id || enr.student_id
                const matches = userId?.toString() === selectedUserId?.toString()
                console.log("🔍 Checking enrollment:", {
                  enrollmentUserId: userId,
                  selectedUserId,
                  matches,
                  enrollment: enr
                })
                return matches
              })
              
              if (enrollment) {
                enrollmentFound = true
                // Try multiple possible fields for enrollment ID
                foundEnrollmentId = 
                  enrollment.id || 
                  enrollment.enrollment_id || 
                  enrollment.enrollment?.id ||
                  enrollment.enrollmentId ||
                  null
                if (foundEnrollmentId) {
                  foundEnrollmentId = foundEnrollmentId.toString()
                }
                console.log("✅ Found enrollment in course enrollments:", {
                  enrollment,
                  foundEnrollmentId,
                  allFields: {
                    id: enrollment.id,
                    enrollment_id: enrollment.enrollment_id,
                    enrollment: enrollment.enrollment,
                  }
                })
              } else {
                console.log("❌ No matching enrollment found in course enrollments")
              }
            } else {
              console.warn("⚠️ Course enrollments API returned non-OK status:", courseResp.status)
            }
          } catch (err) {
            if (cancelled) return
            console.error("❌ Error fetching course enrollments:", err)
          }
        }

        if (isMountedRef.current && !cancelled) {
          setIsEnrolled(enrollmentFound)
          setEnrollmentId(foundEnrollmentId)
          console.log("✅ Enrollment check result:", {
            found: enrollmentFound,
            enrollmentId: foundEnrollmentId,
            userId: selectedUserId,
            courseId: selectedCourseId,
            userEnrollmentsCount: userEnrollments.length,
            courseEnrollmentsCount: courseEnrollments.length,
          })
          
          // Debug logging
          if (enrollmentFound) {
            console.log("🎯 Student IS enrolled - Unenroll button should be visible")
          } else {
            console.log("❌ Student is NOT enrolled - Enroll button should be visible")
          }
        }
      } catch (err) {
        if (cancelled) return
        console.error("Error in enrollment check:", err)
        if (isMountedRef.current && !cancelled) {
          setIsEnrolled(false)
          setEnrollmentId(null)
          setLastUserEnrollments([])
          setLastCourseEnrollments([])
        }
      } finally {
        if (isMountedRef.current && !cancelled) {
          setCheckingEnrollment(false)
        }
      }
    }

    checkEnrollmentStatus()

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [selectedUserId, selectedCourseId])

  /* -------------------------
     Enroll handler (uses safe parse + parseError)
     ------------------------- */
  const handleEnroll = async () => {
    if (!selectedUserId || !selectedCourseId) {
      setError("Please select both a student and a course.")
      return
    }

    try {
      setEnrolling(true)
      setError(null)
      setSuccess(null)

      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null
      if (!token) throw new Error("Authentication required. Please login again.")

      const url = `${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/admin/enroll-user/${selectedCourseId}?user_id=${selectedUserId}`
      const payload: any = { discount_code: "", country: "INDIA" }
      
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      })

      const data = await safeParseJson(res)
      
      if (res.ok) {
        if (isMountedRef.current) {
        setSuccess(
          `Student "${selectedStudent?.name}" has been successfully enrolled in "${selectedCourse?.title}"!`
        )
          // Extract enrollment ID from response
          const enrollmentData = data.enrollment || data.data || data
          if (enrollmentData?.id) {
            setEnrollmentId(enrollmentData.id.toString())
            setIsEnrolled(true)
          }
          // Trigger enrollment status check by updating the course ID (this will trigger the useEffect)
          const currentCourseId = selectedCourseId
        setSelectedCourseId("")
          setTimeout(() => {
            if (isMountedRef.current) {
              setSelectedCourseId(currentCourseId)
            }
          }, 500)
        setSearchUser("")
        setSearchCourse("")
        setConfirmDialogOpen(false)
        }
      } else {
        const errorMessage = parseError(data)
        if (isMountedRef.current) setError(errorMessage)

        // check for duplicate-enrollment style messages
        const lowered = errorMessage.toLowerCase()
        const isDuplicate =
          lowered.includes("already enrolled") || lowered.includes("already exists")
        if (isDuplicate && isMountedRef.current) {
          setIsEnrolled(true)
          // try to recover enrollment id from cached arrays
          let foundId: string | null = null
          if (lastUserEnrollments.length) {
            const enr = lastUserEnrollments.find((enr) =>
              (enr.course_id || enr.course?.id || enr.courses?.id)?.toString() ===
              selectedCourseId.toString()
            )
            if (enr) foundId = enr.id || enr.enrollment_id || null
          }
          if (!foundId && lastCourseEnrollments.length) {
            const enr = lastCourseEnrollments.find((enr) =>
              (enr.user_id || enr.user?.id || enr.student_id)?.toString() ===
              selectedUserId.toString()
            )
            if (enr) foundId = enr.id || enr.enrollment_id || null
          }
          setEnrollmentId(foundId)
        }
        
        throw new Error(errorMessage)
      }
    } catch (err: any) {
      if (isMountedRef.current) setError(err.message || "Failed to enroll student. Please try again.")
    } finally {
      if (isMountedRef.current) setEnrolling(false)
    }
  }

  /* -------------------------
     Unenroll flow
     ------------------------- */
  const openUnenrollDialog = (student: {
    id: string
    enrollment_id: string
    name: string
    email: string
  }) => {
    setStudentToUnenroll(student)
    setUnenrollDialogOpen(true)
  }

  const closeUnenrollDialog = () => {
    setStudentToUnenroll(null)
    setUnenrollDialogOpen(false)
  }

  const processUnenroll = async ({
    courseId,
    studentId,
    enrollmentId,
    studentName,
  }: {
    courseId: string
    studentId: string
    enrollmentId: string
    studentName: string
  }) => {
    try {
      setUnenrolling(true)
      setError(null)
      setSuccess(null)

      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
          : null
      if (!token) throw new Error("Authentication required. Please login again.")

      let response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/unenroll/${studentId}/${courseId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          accept: "application/json",
        },
      })

      // if backend uses 404 for resource not found, try admin unenroll endpoint fallback
      if (!response.ok && response.status === 404) {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/unenroll/${studentId}/${courseId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              accept: "application/json",
            },
          }
        )
      }

      const data = await safeParseJson(response)

      if (response.ok) {
        if (isMountedRef.current) {
          setSuccess(
            `Student "${studentName}" has been successfully unenrolled from "${selectedCourse?.title}"!`
          )
          // Trigger enrollment status check by updating the course ID (this will trigger the useEffect)
          const currentCourseId = selectedCourseId
          setSelectedCourseId("")
          setTimeout(() => {
            if (isMountedRef.current) {
              setSelectedCourseId(currentCourseId)
            }
          }, 100)
          closeUnenrollDialog()
        }
      } else {
        const errMsg = parseError(data)
        throw new Error(errMsg)
      }
    } catch (err: any) {
      if (isMountedRef.current) setError(err.message || "Failed to unenroll student. Please try again.")
    } finally {
      if (isMountedRef.current) setUnenrolling(false)
    }
  }

  const handleConfirmEnroll = () => {
    if (!selectedUserId || !selectedCourseId) {
      setError("Please select both a student and a course.")
      return
    }
    if (isEnrolled) {
      setError("This student is already enrolled in this course. Use the unenroll button to remove them.")
      return
    }
    setConfirmDialogOpen(true)
  }

  const handleConfirmUnenroll = () => {
    if (!selectedUserId || !selectedCourseId || !isEnrolled) {
      setError("Cannot unenroll: Student is not enrolled in this course.")
      return
    }

    // If enrollmentId is missing, try to find it from cached enrollments
    let finalEnrollmentId = enrollmentId
    if (!finalEnrollmentId) {
      // Try to find from lastUserEnrollments
      const enr = lastUserEnrollments.find((enr) =>
        (enr.course_id || enr.course?.id || enr.courses?.id)?.toString() === selectedCourseId.toString()
      )
      if (enr) {
        finalEnrollmentId = enr.id || enr.enrollment_id || null
      }
    }
    
    if (!finalEnrollmentId) {
      // Try to find from lastCourseEnrollments
      const enr = lastCourseEnrollments.find((enr) =>
        (enr.user_id || enr.user?.id || enr.student_id)?.toString() === selectedUserId.toString()
      )
      if (enr) {
        finalEnrollmentId = enr.id || enr.enrollment_id || null
      }
    }

    if (!finalEnrollmentId) {
      setError("Cannot unenroll: Enrollment ID not found. Please refresh the page and try again.")
      return
    }

    openUnenrollDialog({
      id: selectedUserId,
      enrollment_id: finalEnrollmentId,
      name: selectedStudent?.name || "Student",
      email: selectedStudent?.email || "",
    })
  }

  const handleDialogUnenroll = async () => {
    if (!studentToUnenroll || !selectedCourseId) {
      setError("Cannot unenroll: Missing enrollment info.")
      return
    }
    await processUnenroll({
      courseId: selectedCourseId,
      studentId: studentToUnenroll.id,
      enrollmentId: studentToUnenroll.enrollment_id,
      studentName: studentToUnenroll.name,
    })
  }

  // Certificate Generation/Viewing handler
  const handleCertificateAction = async () => {
    if (!enrollmentId) return
    if (certificateStatus === "viewable" && certificateUrl) {
      // Open certificate viewer page
      router.push(certificateUrl)
    } else if (certificateStatus === "generatable" && certificateUrl) {
      // Request certificate generation, then view after success
      setCertificateStatus("loading")
      setCertificateError(null)
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("access_token") || localStorage.getItem("authToken")
            : null
        const resp = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/certificates/generate/${enrollmentId}`, {
          method: "POST",
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            "Content-Type": "application/json",
            accept: "application/json",
          },
        })
        const data = await safeParseJson(resp)
        if (resp.ok) {
          setCertificateStatus("viewable")
          setCertificateUrl(`/view/${enrollmentId}`)
          // Optionally immediately open the new certificate view page
          router.push(`/view/${enrollmentId}`)
        } else {
          setCertificateStatus("error")
          setCertificateError(parseError(data) || "Certificate generation failed.")
        }
      } catch (err: any) {
        setCertificateStatus("error")
        setCertificateError(err?.message || "Certificate generation failed.")
      }
    }
  }

  /* -------------------------
     Loading screen
     ------------------------- */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">Loading students and courses...</p>
        </div>
      </div>
    )
  }

  /* -------------------------
     Render
     ------------------------- */
  return (
    <div className="min-h-screen p-1">
      <div className="max-w-7xl  mx-auto space-y-2">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <UserPlus className="w-8 h-8 text-emerald-600" />
              Enroll Student to Course
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Assign students to courses and manage enrollments</p>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={fetchData} variant="outline" size="sm" disabled={loading}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          </div>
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
          {/* Students */}
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" />
                Select Student
              </CardTitle>
              <CardDescription>Choose a student to enroll in a course</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input placeholder="Search students..." value={searchUser} onChange={(e) => setSearchUser(e.target.value)} className="pl-10" />
              </div>

              <Select value={selectedUserId} onValueChange={(val) => setSelectedUserId(val)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px] bg-white dark:bg-gray-800">
                  {filteredUsers.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400">{searchUser ? "No students found" : "No students available"}</div>
                  ) : (
                    filteredUsers.map((student) => (
                      <SelectItem key={student.id} value={student.id} className="cursor-pointer">
                        <div className="flex flex-col">
                          <span className="font-medium">{student.name}</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">{student.email}</span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {selectedStudent && (
                <Card className="bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                        <User className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">{selectedStudent.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{selectedStudent.email}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <p className="text-sm text-gray-500 dark:text-gray-400">
                {filteredUsers.length} student{filteredUsers.length !== 1 ? "s" : ""} available
              </p>
            </CardContent>
          </Card>

          {/* Courses */}
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Select Course
              </CardTitle>
              <CardDescription>Choose a course to enroll the student in</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input placeholder="Search courses..." value={searchCourse} onChange={(e) => setSearchCourse(e.target.value)} className="pl-10" />
              </div>

              <Select value={selectedCourseId} onValueChange={(val) => setSelectedCourseId(val)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px] bg-white dark:bg-gray-800">
                  {filteredCourses.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400">{searchCourse ? "No courses found" : "No courses available"}</div>
                  ) : (
                    filteredCourses.map((course) => (
                      <SelectItem key={course.id} value={course.id} className="cursor-pointer">
                        <div className="flex flex-col">
                          <span className="font-medium">{course.title}</span>
                          {course.language && <span className="text-xs text-gray-500 dark:text-gray-400">{course.language}</span>}
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {selectedCourse && (
                <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{selectedCourse.title}</h3>
                    {selectedCourse.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">{selectedCourse.description}</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedCourse.language && (
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">
                          {selectedCourse.language}
                        </Badge>
                      )}
                      {selectedCourse.level && (
                        <Badge variant="outline" className="bg-teal-100 text-teal-700 dark:bg-teal-900/20 dark:text-teal-400">
                          {selectedCourse.level}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              <p className="text-sm text-gray-500 dark:text-gray-400">
                {filteredCourses.length} course{filteredCourses.length !== 1 ? "s" : ""} available
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Enrollment Status & Actions */}
        {selectedStudent && selectedCourse && (
          <Card className={`bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md ${isEnrolled ? "border-orange-200 dark:border-orange-800" : ""}`}>
            <CardContent className="p-6">
              {checkingEnrollment ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin text-gray-400 mr-2" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Checking enrollment status...</span>
                </div>
              ) : isEnrolled === true ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">Already Enrolled</h3>
                      <p className="text-sm text-orange-700 dark:text-orange-300">
                        <strong>{selectedStudent.name}</strong> is already enrolled in <strong>{selectedCourse.title}</strong>.
                      </p>
                      {enrollmentId && (
                        <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                          Enrollment ID: {enrollmentId}
                        </p>
                      )}
                      {/* Certificate Actions */}
                      {enrollmentId && (
                        <div className="mt-2">
                          {certificateStatus === "loading" ? (
                            <Button disabled size="sm" className="mr-2">
                              <Loader2 className="w-4 h-4 animate-spin mr-1" /> Checking certificate...
                            </Button>
                          ) : certificateStatus === "viewable" && certificateUrl ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mr-2 border-blue-600 text-blue-700 hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400"
                              onClick={() => router.push(certificateUrl)}
                              title="View Certificate"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View Certificate
                            </Button>
                          ) : certificateStatus === "generatable" && certificateUrl ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="mr-2 border-green-600 text-green-700 hover:bg-green-50 dark:border-green-500 dark:text-green-400"
                              onClick={handleCertificateAction}
                              title="Generate Certificate"
                            >
                              <Award className="w-4 h-4 mr-1" />
                              Generate Certificate
                            </Button>
                          ) : certificateStatus === "error" ? (
                            <div className="text-xs text-red-600 mt-2">
                              {certificateError || "Certificate error."}
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    {!enrollmentId && (
                      <Button
                        onClick={() => {
                          // Force refresh by clearing and resetting
                          const currentUserId = selectedUserId
                          const currentCourseId = selectedCourseId
                          setSelectedUserId("")
                          setSelectedCourseId("")
                          setTimeout(() => {
                            setSelectedUserId(currentUserId)
                            setSelectedCourseId(currentCourseId)
                          }, 100)
                        }}
                        variant="outline"
                        size="lg"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh Status
                      </Button>
                    )}
                    <Button
                      onClick={handleConfirmUnenroll}
                      disabled={unenrolling}
                      variant="destructive"
                      size="lg"
                      className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white"
                    >
                      {unenrolling ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Unenrolling...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Unenroll Student
                        </>
                      )}
                    </Button>
                  </div>
                  {!enrollmentId && (
                    <div className="text-xs text-yellow-600 dark:text-yellow-400 mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                      ⚠️ Enrollment ID not found. The system will try to find it automatically when you click unenroll.
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Ready to Enroll?</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Enroll <strong>{selectedStudent.name}</strong> in <strong>{selectedCourse.title}</strong>.
                      </p>
                    </div>
                    <Button
                      onClick={handleConfirmEnroll}
                      disabled={enrolling || checkingEnrollment}
                      className="ml-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                      size="lg"
                    >
                      {enrolling ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Enrolling...
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-4 h-4 mr-2" />
                          Enroll Student
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* When nothing selected */}
        {(!selectedStudent || !selectedCourse) && (
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Ready to Enroll?</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Please select both a student and a course to proceed.</p>
              </div>
              <Button
                onClick={handleConfirmEnroll}
                disabled={!selectedUserId || !selectedCourseId || enrolling}
                className="ml-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white"
                size="lg"
              >
                {enrolling ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enrolling...
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Enroll Student
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
        )}

        {/* Add new student CTA */}
        <div className="text-center">
          <span className="text-gray-600 dark:text-gray-400 text-sm">Can&apos;t find a student? </span>
          <Button
            variant="outline"
            className="ml-1 border-2 border-emerald-500 hover:bg-emerald-50 hover:border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:hover:bg-emerald-900/20 dark:text-emerald-400"
            onClick={() => router.push("/admin/dashboard/registerStudent")}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add New Student
          </Button>
        </div>

        {/* Enrollment Confirmation Dialog */}
        <Dialog open={confirmDialogOpen} onOpenChange={setConfirmDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader className="">
              <DialogTitle className="">Confirm Enrollment</DialogTitle>
              <DialogDescription className="">Are you sure you want to enroll this student in the selected course?</DialogDescription>
            </DialogHeader>

            {selectedStudent && selectedCourse && (
              <div className="space-y-4 py-4">
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Student:</p>
                  <p className="text-sm text-gray-900 dark:text-white">{selectedStudent.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{selectedStudent.email}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Course:</p>
                  <p className="text-sm text-gray-900 dark:text-white">{selectedCourse.title}</p>
                </div>
              </div>
            )}

            <DialogFooter className="flex justify-end">
              <Button variant="outline" onClick={() => setConfirmDialogOpen(false)} disabled={enrolling}>Cancel</Button>
              <Button onClick={handleEnroll} disabled={enrolling} className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white">
                {enrolling ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enrolling...
                  </>
                ) : (
                  "Confirm Enrollment"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Unenroll Confirmation Dialog */}
        <Dialog open={unenrollDialogOpen} onOpenChange={closeUnenrollDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader className="">
              <DialogTitle className="text-red-600 dark:text-red-400">Confirm Unenrollment</DialogTitle>
              <DialogDescription className="">Are you sure you want to unenroll this student from the course? This action cannot be undone.</DialogDescription>
            </DialogHeader>

            {studentToUnenroll && (
              <div className="space-y-4 py-4">
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-2">Student:</p>
                  <p className="text-sm text-red-900 dark:text-red-100">{studentToUnenroll.name}</p>
                  <p className="text-xs text-red-600 dark:text-red-400">{studentToUnenroll.email}</p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-800">
                  <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-2">Course:</p>
                  <p className="text-sm text-red-900 dark:text-red-100">{selectedCourse?.title}</p>
                </div>
              </div>
            )}

            <DialogFooter className={undefined}>
              <Button variant="outline" onClick={closeUnenrollDialog} disabled={unenrolling}>Cancel</Button>
              <Button onClick={handleDialogUnenroll} disabled={unenrolling} variant="destructive" className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white">
                {unenrolling ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Unenrolling...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Confirm Unenrollment
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}