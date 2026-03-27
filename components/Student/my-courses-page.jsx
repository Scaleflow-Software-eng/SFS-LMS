"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Clock, CheckCircle, Play, RotateCcw, Users, Star, Calendar } from "lucide-react"
import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
const getCourseType = (course) => {
  if (!course) return "self-paced";
    const extractString = (value) => {
    if (!value) return null;
    if (Array.isArray(value)) {
      if (value.length === 0) return null;
      const first = value[0];
      return typeof first === "string" ? first : String(first);
    }
    if (typeof value === "string") {
      return value;
    }
    return String(value);
  };
  
  // Check course_type first (can be array or string)
  const courseType = extractString(course.course_type);
  if (courseType) {
    return courseType.toLowerCase() === "live" ? "live" : "self-paced";
  }
  
  // Fallback to mode
  const mode = extractString(course.mode);
  if (mode) {
    return mode.toLowerCase() === "live" ? "live" : "self-paced";
  }
  
  // Fallback to type
  const type = extractString(course.type);
  if (type) {
    return type.toLowerCase() === "live" ? "live" : "self-paced";
  }
  
  return "self-paced";
};

// Removed hardcoded courses - now using API data only

// EnrolledCoursesSection component to display enrolled courses from API
function EnrolledCoursesSection({ mode = "self-paced" }) {
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const router = useRouter()

  useEffect(() => {
    const fetchEnrolledCourses = async () => {
      try {
        setLoading(true)
        setError(null)

        // Get access token from localStorage
        const accessToken = localStorage.getItem('access_token')

        if (!accessToken) {
          throw new Error('Authentication required. Please login again.')
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        })

        if (!response.ok) {
          if (response.status === 404) {
            setEnrolledCourses([])
            return
          }
          throw new Error(`Failed to fetch enrolled courses: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()

        // Handle different response formats
        let enrollmentsArray = []
        if (Array.isArray(data)) {
          enrollmentsArray = data
        } else if (data.enrollments && Array.isArray(data.enrollments)) {
          enrollmentsArray = data.enrollments
        } else if (data.data && Array.isArray(data.data)) {
          enrollmentsArray = data.data
        }

        // Filter courses based on mode (live vs self-paced)
        const filteredEnrollments = enrollmentsArray.filter((enrollment) => {
          const course = enrollment.courses || enrollment.course || {}
          const courseMode = getCourseType(course)
          
          // Match mode: 'live' should match 'live', everything else is 'self-paced'
          if (mode === 'live') {
            return courseMode === 'live'
          } else {
            return courseMode !== 'live'
          }
        })

        setEnrolledCourses(filteredEnrollments)
      } catch (err) {
        setError(err.message)
        console.error('Error fetching enrolled courses:', err)
        setEnrolledCourses([]) // Ensure it's always an array
      } finally {
        setLoading(false)
      }
    }

    fetchEnrolledCourses()
  }, [mode])

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">My Enrolled Courses</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="w-full h-40 bg-gray-200 dark:bg-gray-700 animate-pulse" />
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">My Enrolled Courses</h2>
        <Card className="bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 dark:text-red-400">Error loading enrolled courses: {error}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (enrolledCourses.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">My Enrolled Courses</h2>
        <Card className="bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800">
          <CardContent className="p-8 text-center">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No enrolled courses yet</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              Browse available courses and enroll to get started
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">My Enrolled Courses</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {enrolledCourses.map((enrollment) => {
          // Safely access nested course data
          const course = enrollment.courses || enrollment.course || {}
          const courseTitle = course.title || enrollment.course_title || 'Untitled Course'
          const courseDescription = course.description || enrollment.course_description || ''
          const thumbnailUrl = course.thumbnail_url || course.thumbnail || "/placeholder.svg"
          // Prioritize course.id over enrollment.course_id to ensure we get the actual course ID
          const courseId = course.id || enrollment.course_id || enrollment.id

          return (
            <Card key={enrollment.id || courseId} className="group hover:shadow-lg transition-all duration-200 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-white dark:bg-slate-800 overflow-hidden flex flex-col">
              <div className="relative w-full h-40 overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20">
                <img
                  src={thumbnailUrl}
                  alt={courseTitle}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = "/placeholder.svg"
                  }}
                />
                <div className="absolute top-2 left-2">
                  <Badge variant="secondary" className="bg-white/90 text-gray-700 text-xs">
                    Enrolled
                  </Badge>
                </div>
                <div className="absolute top-2 right-2">
                  <Badge className={`${enrollment.payment_status === 'paid' ? 'bg-green-600' : 'bg-yellow-600'} text-white text-xs`}>
                    {enrollment.payment_status === 'paid' ? 'Paid' : 'Pending'}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-4 flex flex-col flex-1">
                <div className="flex-1 space-y-3">
                  <div>
                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2 mb-1">
                      {courseTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {courseDescription}
                    </p>
                  </div>

                  {enrollment.expires_at && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      <span>Expires: {new Date(enrollment.expires_at).toLocaleDateString()}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Status:</span>
                    <Badge variant="outline" className={`text-xs ${
                      enrollment.status === 'active' ? 'border-green-500 text-green-700 dark:text-green-400' : 'border-gray-500 text-gray-700 dark:text-gray-400'
                    }`}>
                      {enrollment.status}
                    </Badge>
                  </div>
                </div>

                <Button
                  className="w-full mt-3 gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs"
                  onClick={() => {
                    if (!courseId) {
                      console.error('Course ID is missing:', { enrollment, course })
                      alert('Course ID is missing. Please contact support.')
                      return
                    }
                    router.push(`/student/dashboard/myCourse/${courseId}?mode=${mode}`)
                  }}
                  disabled={!courseId}
                >
                  <Play className="w-3.5 h-3.5" />
                  Start Learning
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

// AvailableCoursesSection component to display all courses from API
function AvailableCoursesSection({ mode = "self-paced" }) {
  const [availableCourses, setAvailableCourses] = useState([])
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const router = useRouter()

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true)
        setError(null)

        // First, fetch enrolled courses to get enrolled course IDs
        const accessToken = localStorage.getItem('access_token')
        let enrolledIds = []

        if (accessToken) {
          try {
            const enrollmentsResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/me`, {
              headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
              }
            })

            if (enrollmentsResponse.ok) {
              const enrollmentsData = await enrollmentsResponse.json()
              let enrollmentsArray = []
              if (Array.isArray(enrollmentsData)) {
                enrollmentsArray = enrollmentsData
              } else if (enrollmentsData.enrollments && Array.isArray(enrollmentsData.enrollments)) {
                enrollmentsArray = enrollmentsData.enrollments
              } else if (enrollmentsData.data && Array.isArray(enrollmentsData.data)) {
                enrollmentsArray = enrollmentsData.data
              }

              enrolledIds = enrollmentsArray
                .map(enrollment => {
                  const course = enrollment.courses || enrollment.course || {}
                  return course.id || enrollment.course_id
                })
                .filter(Boolean)
            }
          } catch (err) {
            console.error('Error fetching enrollments:', err)
          }
        }

        setEnrolledCourseIds(enrolledIds)

        // Then fetch all courses
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses`)

        if (!response.ok) {
          if (response.status === 404) {
            setAvailableCourses([])
            return
          }
          throw new Error(`Failed to fetch courses: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()

        // Handle different response formats
        let coursesArray = []
        if (Array.isArray(data)) {
          coursesArray = data
        } else if (data.courses && Array.isArray(data.courses)) {
          coursesArray = data.courses
        } else if (data.data && Array.isArray(data.data)) {
          coursesArray = data.data
        }

        // Filter courses based on mode (live vs self-paced) and exclude enrolled courses
        const filteredCourses = coursesArray.filter((course) => {
          const courseMode = getCourseType(course)
          const courseId = course.id
          
          // Exclude enrolled courses
          if (enrolledIds.includes(courseId)) {
            return false
          }
          
          // Match mode: 'live' should match 'live', everything else is 'self-paced'
          if (mode === 'live') {
            return courseMode === 'live'
          } else {
            return courseMode !== 'live'
          }
        })

        setAvailableCourses(filteredCourses)
      } catch (err) {
        setError(err.message)
        console.error('Error fetching courses:', err)
        setAvailableCourses([]) // Ensure it's always an array
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [mode])

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Available Courses</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <div className="w-full h-40 bg-gray-200 dark:bg-gray-700 animate-pulse" />
              <CardContent className="p-4">
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-3/4" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Available Courses</h2>
        <Card className="bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 dark:text-red-400">Error loading courses: {error}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (availableCourses.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Available Courses</h2>
        <Card className="bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800">
          <CardContent className="p-8 text-center">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">No courses available at the moment</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              Check back later for new courses
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Available Courses</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {availableCourses.map((course) => (
          <Card key={course.id} className="group hover:shadow-lg transition-all duration-200 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 bg-white dark:bg-slate-800 overflow-hidden flex flex-col">
            <div className="relative w-full h-40 overflow-hidden bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/20 dark:to-indigo-900/20">
              <img
                src={course.thumbnail_url || "/placeholder.svg"}
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onError={(e) => {
                  e.target.src = "/placeholder.svg"
                }}
              />
              <div className="absolute top-2 left-2">
                <Badge variant="secondary" className="bg-white/90 text-gray-700 text-xs">
                  New
                </Badge>
              </div>
            </div>
            <CardContent className="p-4 flex flex-col flex-1">
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2 mb-1">
                    {course.title}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    <span className="truncate">{course.created_by || 'Instructor'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                    <span>4.8</span>
                  </div>
                </div>
              </div>

              <Button
                className="w-full mt-3 gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs"
                onClick={() => router.push(`/student/enrollnow?courseId=${course.id}`)}
              >
                Enroll Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function MyCoursesPage() {
  const searchParams = useSearchParams()
  const [enrolledCourses, setEnrolledCourses] = useState([])
  const [loading, setLoading] = useState(true)

  // Detect mode from URL params or localStorage
  const currentMode = searchParams?.get('mode') || 
    (typeof window !== 'undefined' ? localStorage.getItem('dashboardMode') : null) || 
    'self-paced'

  useEffect(() => {
    // Fetch enrolled courses to calculate stats
    const fetchEnrolledCourses = async () => {
      try {
        const accessToken = localStorage.getItem('access_token')
        if (!accessToken) {
          setLoading(false)
          return
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.ok) {
          const data = await response.json()
          const enrollmentsArray = data.enrollments || data || []
          const allEnrollments = Array.isArray(enrollmentsArray) ? enrollmentsArray : []
          
          // Filter by mode for stats calculation
          const filteredEnrollments = allEnrollments.filter((enrollment) => {
            const course = enrollment.courses || enrollment.course || {}
            const courseMode = getCourseType(course)
            
            if (currentMode === 'live') {
              return courseMode === 'live'
            } else {
              return courseMode !== 'live'
            }
          })
          
          setEnrolledCourses(filteredEnrollments)
        }
      } catch (error) {
        console.error('Error fetching enrolled courses for stats:', error)
        setEnrolledCourses([])
      } finally {
        setLoading(false)
      }
    }

    fetchEnrolledCourses()
  }, [currentMode])

  // Calculate stats from enrolled courses
  const inProgressCount = enrolledCourses.filter(
    (enrollment) => enrollment.status === 'active' && enrollment.courses
  ).length

  const completedCount = enrolledCourses.filter(
    (enrollment) => enrollment.status === 'completed' || enrollment.progress === 100
  ).length

  const totalHours = enrolledCourses.reduce((sum, enrollment) => {
    return sum + (enrollment.courses?.duration_hours || 0)
  }, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          My Courses {currentMode === 'live' ? '(Live Classes)' : '(Self-Paced)'}
        </h1>
        <p className="text-muted-foreground mt-1">
          {currentMode === 'live' 
            ? 'View and manage your live class courses' 
            : 'Continue your self-paced language learning journey'}
        </p>
      </div>

      {/* Course Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">In Progress</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  {loading ? '...' : inProgressCount}
                </p>
              </div>
              <BookOpen className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 dark:from-green-900/20 dark:to-emerald-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Completed</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                  {loading ? '...' : completedCount}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 dark:from-purple-900/20 dark:to-pink-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Total Hours</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                  {loading ? '...' : totalHours}
                </p>
              </div>
              <Clock className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Courses Grid */}
      <div className="space-y-6">
        {/* Enrolled Courses from API */}
        <EnrolledCoursesSection mode={currentMode} />

        {/* Available Courses from API */}
        {/* <AvailableCoursesSection mode={currentMode} /> */}
      </div>
    </div>
  )
}
