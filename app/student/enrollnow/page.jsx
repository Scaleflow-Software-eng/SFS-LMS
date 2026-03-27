"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CheckCircle, CreditCard, Calendar, DollarSign, Clock, User, Loader2, BookOpen, FileText, Video, Award, GraduationCap, Shield, Star, PlayCircle, ArrowLeft } from "lucide-react"

// Razorpay Key - should be in environment variables
const RAZORPAY_KEY = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "YOUR_RAZORPAY_KEY_ID"

function loadRazorpayScript(src) {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true)
      return
    }
    const script = document.createElement("script")
    script.src = src
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function EnrollNowPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const courseId = searchParams.get('courseId')

  const [loading, setLoading] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [fetchingCourse, setFetchingCourse] = useState(false)
  const [enrolled, setEnrolled] = useState(false)
  const [enrollmentData, setEnrollmentData] = useState(null)
  const [error, setError] = useState(null)
  const [courseData, setCourseData] = useState({
    id: courseId,
    title: 'Course',
    price: 0,
    duration: "6 months",
    instructor: "Expert Instructor",
    thumbnail: "/placeholder.svg",
    description: "",
    modules: [],
    modulesCount: 0,
    lessonsCount: 0,
    language: "",
    level: "",
    course_type: "",
    liveClassesCount: 0
  })

  // Check authentication first - REQUIRED
  useEffect(() => {
    const checkAuth = () => {
      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        // User not logged in - redirect to login with return URL
        const returnUrl = `/student/enrollnow?courseId=${courseId || ''}`
        router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`)
        return
      }

      // User is authenticated - proceed with course fetching
      setCheckingAuth(false)
      if (courseId) {
        setFetchingCourse(true)
      } else {
        setError("Course ID is missing. Please select a course.")
      }
    }

    checkAuth()
  }, [courseId, router])

  // Fetch course details from API
  useEffect(() => {
    if (checkingAuth || !courseId) return

    const fetchCourseDetails = async () => {
      try {
        const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
        
        // Fetch course details
        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/${courseId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken && { 'Authorization': `Bearer ${accessToken}` })
          }
        })

        if (response.ok) {
          const data = await response.json()
          const course = data.course || data
          
          // Calculate statistics
          const modulesCount = course.modules?.length || 0
          const lessonsCount = course.modules?.reduce((total, module) => {
            return total + (module.lessons?.length || 0)
          }, 0) || 0
          
          setCourseData({
            id: course.id,
            title: course.title || 'Course',
            price: course.price || 0,
            duration: course.duration_value && course.duration_interval 
              ? `${course.duration_value} ${course.duration_interval}`
              : "6 months",
            instructor: course.created_by || course.instructor || "Expert Instructor",
            thumbnail: course.thumbnail_url || "/placeholder.svg",
            description: course.description || "",
            modules: course.modules || [],
            modulesCount: modulesCount,
            lessonsCount: lessonsCount,
            language: course.language || "",
            level: course.level || course.difficulty_level || "",
            course_type: course.course_type || course.mode || "",
            duration_value: course.duration_value,
            duration_interval: course.duration_interval
          })

          // Fetch live classes count if it's a live course
          if (accessToken && (course.course_type === 'live' || course.mode === 'live')) {
            try {
              const liveResponse = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/zoom/teacher/meetings?course_id=${courseId}`, {
                headers: {
                  'Authorization': `Bearer ${accessToken}`,
                  'Content-Type': 'application/json'
                }
              })
              
              if (liveResponse.ok) {
                const liveData = await liveResponse.json()
                const meetings = liveData.meetings || liveData || []
                setCourseData(prev => ({
                  ...prev,
                  liveClassesCount: Array.isArray(meetings) ? meetings.length : 0
                }))
              }
            } catch (err) {
              console.error('Error fetching live classes:', err)
            }
          }
        } else {
          throw new Error('Failed to fetch course details')
        }
      } catch (err) {
        console.error('Error fetching course details:', err)
        setError(err.message || 'Failed to load course details')
      } finally {
        setFetchingCourse(false)
      }
    }

    fetchCourseDetails()
  }, [courseId, checkingAuth])

  // Handle payment with Razorpay
  const handlePayment = async () => {
    if (!courseId) {
      setError("Course ID is missing")
      return
    }

    try {
      setLoading(true)
      setError(null)

      // Get access token from localStorage
      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')

      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      // Load Razorpay script
      const razorpayLoaded = await loadRazorpayScript("https://checkout.razorpay.com/v1/checkout.js")
      
      if (!razorpayLoaded) {
        throw new Error('Razorpay SDK failed to load. Please check your internet connection.')
      }

      // Create payment order
      const amount = courseData.price * 100 // Convert to paise
      
      const options = {
        key: RAZORPAY_KEY,
        amount: amount,
        currency: "INR",
        name: "MyLanguageGuru",
        description: `Enrollment for ${courseData.title}`,
        image: "/logo.png",
        handler: async function (response) {
          // Payment successful - now complete enrollment
          console.log('Payment successful:', response)
          await completeEnrollment(response, accessToken)
        },
        prefill: {
          name: "Student Name",
          email: "student@example.com",
          contact: ""
        },
        theme: {
          color: "#10B981"
        },
        modal: {
          ondismiss: function() {
            setLoading(false)
          }
        }
      }

      const razorpay = new window.Razorpay(options)
      razorpay.on('payment.failed', function (response) {
        setError(`Payment failed: ${response.error.description}`)
        setLoading(false)
        console.error('Payment failed:', response.error)
      })
      
      razorpay.open()
      
    } catch (err) {
      setError(err.message || 'Failed to initiate payment')
      console.error('Payment error:', err)
      setLoading(false)
    }
  }

  // Complete enrollment after successful payment
  const completeEnrollment = async (paymentResponse, accessToken) => {
    try {
      setLoading(true)
      setError(null)

      // Call enrollment API with payment details
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/${courseId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          discount_code: "",
          payment_id: paymentResponse.razorpay_payment_id,
          payment_order_id: paymentResponse.razorpay_order_id,
          payment_signature: paymentResponse.razorpay_signature
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || `Enrollment failed: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      setEnrollmentData(data)
      setEnrolled(true)

      // Redirect to learning-style page to check enrollments and route appropriately
      setTimeout(() => {
        router.push('/student/learning-style')
      }, 3000)

    } catch (err) {
      setError(err.message || 'Enrollment failed after payment')
      console.error('Enrollment error:', err)
      setLoading(false)
    }
  }

  if (enrolled) {
    return (
      <div className="min-h-screen bg-white p-6">
        <div className="max-w-2xl mx-auto space-y-6 pt-12">
          <Card className="border-2 border-emerald-500 bg-white shadow-lg">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-3">
                🎉 Enrollment Successful!
              </h1>
              <p className="text-gray-600 text-lg">
                Welcome to "{courseData.title}"
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 border-emerald-500 bg-white shadow-lg">
            <CardHeader className="border-b-2 border-emerald-400 bg-white">
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <Award className="w-5 h-5 text-emerald-600" />
                Enrollment Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid gap-4">
                <div className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Enrollment ID</span>
                  </div>
                  <span className="text-sm font-mono font-semibold text-gray-900">
                    {enrollmentData?.enrollment?.[0]?.id || enrollmentData?.id || 'N/A'}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Status</span>
                  </div>
                  <Badge className="bg-emerald-600 text-white shadow-sm">
                    {enrollmentData?.enrollment?.[0]?.status || enrollmentData?.status || 'Active'}
                  </Badge>
                </div>

                <div className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Amount Paid</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">
                    {enrollmentData?.enrollment?.[0]?.currency_symbol || '₹'} {enrollmentData?.enrollment?.[0]?.amount || courseData.price}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600">Enrolled On</span>
                  </div>
                  <span className="text-sm text-gray-900">{new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <Separator />

              <div className="text-center space-y-4">
                <p className="text-sm text-gray-500">
                  Redirecting to your dashboard in 3 seconds...
                </p>
                <Button 
                  onClick={() => router.push('/student/learning-style')}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white h-12 shadow-lg"
                >
                  <PlayCircle className="w-5 h-5 mr-2" />
                  Go to Dashboard Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Show loading state while checking authentication
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto" />
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    )
  }

  if (fetchingCourse) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading course details...</p>
        </div>
      </div>
    )
  }

  if (!courseId) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-6">
        <Card className="border-2 border-red-400 bg-white shadow-xl max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-red-600 text-lg font-medium">Course ID is missing</p>
            <p className="text-gray-600 text-sm">Please select a course to enroll.</p>
            <Button 
              onClick={() => router.push('/student/dashboard/myCourse')} 
              className="mt-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
            >
              Browse Courses
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 border border-gray-200 hover:border-emerald-400"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>

        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            Complete Your Enrollment
          </h1>
          <p className="text-gray-600 text-lg">Review course details and secure your spot</p>
        </div>

        {/* Course Hero Card */}
        <Card className="border-2 border-emerald-500 bg-white shadow-lg overflow-hidden">
          <div className="relative bg-white p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <img
                    src={courseData.thumbnail}
                    alt={courseData.title}
                    className="w-full sm:w-32 h-48 sm:h-32 rounded-xl object-cover shadow-lg border-4 border-white"
                    onError={(e) => {
                      e.target.src = "/placeholder.svg"
                    }}
                  />
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {courseData.language && (
                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300">
                          {courseData.language}
                        </Badge>
                      )}
                      {courseData.level && (
                        <Badge className="bg-teal-100 text-teal-700 border-teal-300">
                          {courseData.level}
                        </Badge>
                      )}
                      {courseData.course_type === 'live' && (
                        <Badge className="bg-cyan-600 text-white shadow-sm">
                          <Video className="w-3 h-3 mr-1" />
                          Live Classes
                        </Badge>
                      )}
                    </div>
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{courseData.title}</h2>
                    <p className="text-gray-600 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      by {courseData.instructor}
                    </p>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed">{courseData.description}</p>
              </div>
              <div className="flex items-center justify-center lg:justify-end">
                <div className="text-center lg:text-right">
                  <div className="text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                    ₹{courseData.price}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">One-time payment</div>
                  <Badge className="mt-3 bg-emerald-100 text-emerald-700 border-emerald-300">
                    💎 Best Value
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-2 border-emerald-500 bg-white shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{courseData.modulesCount}</div>
                  <div className="text-xs text-gray-500">Modules</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-emerald-500 bg-white shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{courseData.lessonsCount}</div>
                  <div className="text-xs text-gray-500">Lessons</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {courseData.course_type === 'live' && (
            <Card className="border-2 border-emerald-500 bg-white shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md">
                    <Video className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{courseData.liveClassesCount}</div>
                    <div className="text-xs text-gray-500">Live Sessions</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-2 border-emerald-500 bg-white shadow-md hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-md">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900">{courseData.duration}</div>
                  <div className="text-xs text-gray-500">Duration</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content & Payment Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Course Content */}
          <Card className="lg:col-span-2 border-2 border-emerald-500 bg-white shadow-lg">
            <CardHeader className="border-b-2 border-emerald-400 bg-white">
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <GraduationCap className="w-5 h-5 text-emerald-600" />
                What You'll Learn
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              {courseData.modules && courseData.modules.length > 0 ? (
                <>
                  <div className="space-y-3">
                    {courseData.modules.slice(0, 3).map((module, index) => (
                      <div key={module.id || index} className="flex items-start gap-3 p-4 rounded-xl bg-white border-2 border-emerald-300 hover:border-emerald-500 transition-colors">
                        <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 shadow-md">
                          <span className="text-white text-sm font-bold">{index + 1}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{module.title || `Module ${index + 1}`}</h4>
                          <p className="text-sm text-gray-500 mt-1">
                            {module.lessons?.length || 0} lessons
                          </p>
                        </div>
                        <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                  {courseData.modules.length > 3 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      + {courseData.modules.length - 3} more comprehensive modules
                    </p>
                  )}
                </>
              ) : (
                <p className="text-gray-500 text-sm text-center py-4">
                  Course content will be available after enrollment.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Payment Card */}
          <Card className="border-2 border-emerald-500 bg-white shadow-lg lg:sticky lg:top-6 h-fit">
            <CardHeader className="border-b-2 border-emerald-400 bg-white">
              <CardTitle className="flex items-center gap-2 text-gray-900">
                <CreditCard className="w-5 h-5 text-emerald-600" />
                Payment Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Price Breakdown */}
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Course Price</span>
                  <span className="font-semibold text-gray-900">₹{courseData.price}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-emerald-600 font-semibold">-₹0</span>
                </div>
                <Separator className="bg-emerald-300" />
                <div className="flex justify-between items-center pt-2">
                  <span className="font-bold text-lg text-gray-900">Total Amount</span>
                  <span className="font-bold text-3xl text-emerald-600">₹{courseData.price}</span>
                </div>
              </div>

              <Separator className="bg-emerald-300" />

              {/* Benefits */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-gray-700">Lifetime access to all content</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Award className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-gray-700">Certificate of completion</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Shield className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-gray-700">30-day money-back guarantee</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <Star className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-gray-700">24/7 dedicated support</span>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-4 rounded-xl bg-red-50 border-2 border-red-200">
                  <p className="text-red-600 text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <Button
                  onClick={handlePayment}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white h-14 text-base font-bold shadow-lg hover:shadow-xl transition-all"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5 mr-2" />
                      Pay ₹{courseData.price} & Enroll Now
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={loading}
                  className="w-full border-2 border-emerald-500 hover:bg-emerald-50 hover:border-emerald-600 text-gray-700 h-12"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
                <p className="text-xs text-center text-gray-500 pt-2">
                  🔒 Secure payment powered by Razorpay
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}