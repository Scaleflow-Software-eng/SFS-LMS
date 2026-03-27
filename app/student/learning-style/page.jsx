"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { GraduationCap, Clock, CalendarDays, BookOpen, Loader2, AlertCircle } from "lucide-react";
import Header from "@/components/Common/Header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Helper function to get course type (handles both array and string formats)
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
  
  const courseType = extractString(course.course_type);
  if (courseType) {
    return courseType.toLowerCase() === "live" ? "live" : "self-paced";
  }
  
  const mode = extractString(course.mode);
  if (mode) {
    return mode.toLowerCase() === "live" ? "live" : "self-paced";
  }
  
  const type = extractString(course.type);
  if (type) {
    return type.toLowerCase() === "live" ? "live" : "self-paced";
  }
  
  return "self-paced";
};

const pathways = [
  {
    id: "self-paced",
    title: "Self-Paced Learning Pathway",
    subtitle: "Perfect for independent learners who prefer flexibility",
    description: [
      "On-demand video lessons and structured modules",
      "Learn anytime, anywhere with downloadable resources",
      "Track your milestones with smart progress analytics"
    ],
    cta: "Self-Paced",
    accent: "from-amber-200/80 to-orange-200/60",
    icon: Clock
  },
  {
    id: "live",
    title: "Live Class Learning Pathway",
    subtitle: "Ideal for collaborative learners seeking real-time support",
    description: [
      "Interactive classes with expert instructors",
      "Doubt-solving rooms, group sessions & peer learning",
      "Structured schedules with reminders and personalized plans"
    ],
    cta: "Expert Lead",
    accent: "from-indigo-200/80 to-sky-200/60",
    icon: GraduationCap
  }
];

export default function LearningStyleSelectionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState([]);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [error, setError] = useState(null);
  const [showPathwaySelection, setShowPathwaySelection] = useState(false);
  const [enrollingCourseId, setEnrollingCourseId] = useState(null);
  const [enrollmentSuccess, setEnrollmentSuccess] = useState(false);

  // Fetch available courses function
  const fetchAvailableCourses = useCallback(async (accessToken = null) => {
    try {
      const coursesUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/courses`;
      console.log('📡 Fetching available courses from:', coursesUrl);
      
      const headers = {
        'Content-Type': 'application/json'
      };
      
      // Add auth token if available
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      }
      
      const response = await fetch(coursesUrl, {
        method: 'GET',
        headers: headers
      });

      console.log('📥 Courses response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Courses data received:', data);
        
        // Handle different response formats
        let coursesArray = [];
        if (Array.isArray(data)) {
          coursesArray = data;
        } else if (data.courses && Array.isArray(data.courses)) {
          coursesArray = data.courses;
        } else if (data.data && Array.isArray(data.data)) {
          coursesArray = data.data;
        }
        
        console.log('📋 Processed courses array:', coursesArray.length, 'courses');
        setAvailableCourses(Array.isArray(coursesArray) ? coursesArray : []);
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to fetch courses:', response.status, response.statusText, errorText);
        // Try to parse error if it's JSON
        try {
          const errorData = JSON.parse(errorText);
          console.error('❌ Courses API error:', errorData);
        } catch (e) {
          console.error('❌ Error response is not JSON');
        }
      }
    } catch (err) {
      console.error('❌ Error fetching courses:', err);
      setError(err.message || 'Failed to fetch courses');
    }
  }, []);

  // Handle enrollment for a specific course
  const handleCourseEnrollment = useCallback(async (courseId, accessToken) => {
    try {
      setEnrollingCourseId(courseId);
      setError(null);
      
      console.log('📝 Enrolling in course:', courseId);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/${courseId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          discount_code: ""
        })
      });

      console.log('📥 Enrollment response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Enrollment failed' }));
        throw new Error(errorData.detail || `Enrollment failed: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Enrollment successful:', data);
      
      // Remove courseId from URL
      const newUrl = window.location.pathname;
      window.history.replaceState({}, '', newUrl);
      
      // Return success - enrollments will be checked after this
      return true;
    } catch (err) {
      console.error('❌ Enrollment error:', err);
      setError(err.message || 'Failed to enroll in course');
      return false;
    } finally {
      setEnrollingCourseId(null);
    }
  }, []);

  useEffect(() => {
    const checkEnrollments = async () => {
      try {
        setLoading(true);
        setError(null);

        // Check if user is logged in
        const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken');
        
        // Check if courseId is in URL params (user clicked Enroll Now)
        const courseId = searchParams?.get('courseId');
        
        console.log('🔍 Checking enrollments...', { hasToken: !!accessToken, courseId });
        
        if (!accessToken) {
          console.log('❌ No access token - showing available courses');
          // Not logged in - show courses to enroll
          await fetchAvailableCourses(null);
          setLoading(false);
          return;
        }

        // If courseId is provided, enroll first
        if (courseId) {
          console.log('🎯 Course ID found in URL - enrolling first');
          const enrolled = await handleCourseEnrollment(courseId, accessToken);
          if (!enrolled) {
            // Enrollment failed, show available courses
            await fetchAvailableCourses(accessToken);
            setLoading(false);
            return;
          }
          // Enrollment successful - show success message briefly, then continue
          setEnrollmentSuccess(true);
          // Wait a moment to show success, then continue checking enrollments
          await new Promise(resolve => setTimeout(resolve, 2000));
          setEnrollmentSuccess(false);
          // Continue to check enrollments below
        }

        // Fetch enrollments
        const enrollmentsUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/me`;
        console.log('📡 Fetching enrollments from:', enrollmentsUrl);
        
        const response = await fetch(enrollmentsUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        });

        console.log('📥 Enrollment response status:', response.status, response.statusText);

        if (!response.ok) {
          if (response.status === 404) {
            console.log('ℹ️ No enrollments found (404) - showing available courses');
            // No enrollments - show courses to enroll
            await fetchAvailableCourses(accessToken);
            setLoading(false);
            return;
          }
          
          // Try to get error message from response
          let errorMessage = `Failed to fetch enrollments: ${response.status}`;
          try {
            const errorData = await response.json();
            errorMessage = errorData.detail || errorData.message || errorMessage;
            console.error('❌ Enrollment API error:', errorData);
          } catch (e) {
            console.error('❌ Failed to parse error response:', e);
          }
          
          throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('✅ Enrollment data received:', data);
        
        // Handle different response formats
        let enrollmentsArray = [];
        if (Array.isArray(data)) {
          enrollmentsArray = data;
        } else if (data.enrollments && Array.isArray(data.enrollments)) {
          enrollmentsArray = data.enrollments;
        } else if (data.data && Array.isArray(data.data)) {
          enrollmentsArray = data.data;
        } else if (data && typeof data === 'object') {
          // Try to find any array in the response
          const possibleArrays = Object.values(data).filter(Array.isArray);
          if (possibleArrays.length > 0) {
            enrollmentsArray = possibleArrays[0];
          }
        }
        
        console.log('📋 Processed enrollments array:', enrollmentsArray, 'Length:', enrollmentsArray.length);

        if (enrollmentsArray.length === 0) {
          console.log('ℹ️ No enrollments in array - showing available courses');
          // No enrollments - show courses to enroll
          await fetchAvailableCourses(accessToken);
          setLoading(false);
          return;
        }

        // Check course types from enrollments
        const courseTypes = new Set();
        enrollmentsArray.forEach((enrollment) => {
          const course = enrollment.courses || enrollment.course || {};
          const courseType = getCourseType(course);
          console.log('📚 Course type detected:', { 
            courseId: course.id, 
            courseTitle: course.title, 
            courseType,
            rawCourseType: course.course_type 
          });
          courseTypes.add(courseType);
        });

        const hasLive = courseTypes.has('live');
        const hasSelfPaced = courseTypes.has('self-paced');
        
        console.log('🎯 Course types detected:', { hasLive, hasSelfPaced, courseTypes: Array.from(courseTypes) });

        if (hasLive && hasSelfPaced) {
          console.log('✅ Both types found - showing pathway selection');
          // Both types - show pathway selection
          setShowPathwaySelection(true);
          setEnrollments(enrollmentsArray);
        } else if (hasLive) {
          console.log('🚀 Only live - redirecting to live dashboard');
          // Only live - redirect to live dashboard
          router.push('/student/live-classes/dashboard/live');
        } else if (hasSelfPaced) {
          console.log('🚀 Only self-paced - redirecting to self-paced dashboard');
          // Only self-paced - redirect to self-paced dashboard
          router.push('/student/self-paced/dashboard/home');
        } else {
          console.log('⚠️ No valid course types - showing available courses');
          // No valid course types - show courses to enroll
          await fetchAvailableCourses(accessToken);
        }

        setLoading(false);
      } catch (err) {
        console.error('❌ Error checking enrollments:', err);
        setError(err.message || 'Failed to check enrollments');
        // Still try to show available courses on error
        const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken');
        await fetchAvailableCourses(accessToken);
        setLoading(false);
      }
    };

    checkEnrollments();
  }, [router, fetchAvailableCourses, searchParams, handleCourseEnrollment]);

  const handleSelect = (pathwayId) => {
    try {
      localStorage.setItem("preferred_learning_mode", pathwayId);
      localStorage.setItem("dashboardMode", pathwayId);
    } catch (error) {
      console.warn("Unable to persist learning mode", error);
    }
    const targetPath =
      pathwayId === "live"
        ? "/student/live-classes/dashboard/live"
        : "/student/self-paced/dashboard/home";

    router.push(targetPath);
  };

  const handleEnroll = (courseId) => {
    router.push(`/student/enrollnow?courseId=${courseId}`);
  };

  // Loading state
  if (loading || enrollingCourseId) {
    return (
      <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-yellow-50 via-white to-slate-100 text-gray-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
          <p className="text-gray-600">
            {enrollingCourseId ? 'Enrolling in course...' : 'Checking your enrollments...'}
          </p>
        </div>
      </div>
    );
  }
  if (enrollmentSuccess && loading) {
    return (
      <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-yellow-50 via-white to-slate-100 text-gray-800">
        <main className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16 3xl:px-20 pt-12 sm:pt-16 md:pt-20 lg:pt-24 2xl:pt-28 3xl:pt-32 pb-8 sm:pb-12 md:pb-16 lg:pb-20">
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">✓</span>
              </div>
              <h2 className="text-2xl font-bold text-green-800 mb-2">Enrollment Successful!</h2>
              <p className="text-green-700 mb-4">You have been successfully enrolled in the course.</p>
              <p className="text-sm text-green-600 mb-6">Setting up your dashboard...</p>
              <Loader2 className="w-6 h-6 animate-spin text-green-600 mx-auto" />
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }
  if (error && availableCourses.length === 0 && !showPathwaySelection) {
    return (
      <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-yellow-50 via-white to-slate-100 text-gray-800">
        <main className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16 3xl:px-20 pt-12 sm:pt-16 md:pt-20 lg:pt-24 2xl:pt-28 3xl:pt-32 pb-8 sm:pb-12 md:pb-16 lg:pb-20">
          <Card className="bg-red-50 border-red-200">
            <CardContent className="p-6 text-center">
              <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <p className="text-red-600 mb-4">Error: {error}</p>
              <div className="flex gap-2 justify-center">
                <Button onClick={() => window.location.reload()}>Try Again</Button>
                <Button variant="outline" onClick={() => router.push('/student/learning-style')}>
                  Go Back
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  // Show available courses if no enrollments
  if (!showPathwaySelection && availableCourses.length > 0) {
    return (
      <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-yellow-50 via-white to-slate-100 text-gray-800">
        <main className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16 3xl:px-20 pt-12 sm:pt-16 md:pt-20 lg:pt-24 2xl:pt-28 3xl:pt-32 pb-8 sm:pb-12 md:pb-16 lg:pb-20">
          <section className="mb-8 sm:mb-10 md:mb-12 lg:mb-14 2xl:mb-16 3xl:mb-20 text-center">
            <h2 className="mt-4 sm:mt-6 text-2xl sm:text-3xl md:text-4xl lg:text-5xl 2xl:text-6xl 3xl:text-7xl font-semibold text-gray-900">
              Available Courses
            </h2>
            <p className="mx-auto mt-3 sm:mt-4 md:mt-5 lg:mt-6 max-w-2xl text-sm sm:text-base md:text-lg lg:text-xl 2xl:text-2xl 3xl:text-3xl text-gray-600 px-4 sm:px-0">
              Enroll in a course to get started with your learning journey.
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableCourses.map((course) => (
              <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={course.thumbnail_url || "/placeholder.svg"}
                    alt={course.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge variant="secondary" className="bg-white/90 text-gray-700">
                      {getCourseType(course) === 'live' ? 'Live' : 'Self-Paced'}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {course.description}
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => handleEnroll(course.id)}
                  >
                    <BookOpen className="w-4 h-4 mr-2" />
                    Enroll Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // Show pathway selection (when user has both types of courses)
  return (
    <div className="min-h-screen overflow-y-auto bg-gradient-to-br from-yellow-50 via-white to-slate-100 text-gray-800">
      {/* <Header /> */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 2xl:px-16 3xl:px-20 pt-12 sm:pt-16 md:pt-20 lg:pt-24 2xl:pt-28 3xl:pt-32 pb-8 sm:pb-12 md:pb-16 lg:pb-20">
        <section className="mb-8 sm:mb-10 md:mb-12 lg:mb-14 2xl:mb-16 3xl:mb-20 text-center">
          <h2 className="mt-4 sm:mt-6 text-2xl sm:text-3xl md:text-4xl lg:text-5xl 2xl:text-6xl 3xl:text-7xl font-semibold text-gray-900">
            Pick the mode that fits your schedule and goals
          </h2>
          <p className="mx-auto mt-3 sm:mt-4 md:mt-5 lg:mt-6 max-w-2xl text-sm sm:text-base md:text-lg lg:text-xl 2xl:text-2xl 3xl:text-3xl text-gray-600 px-4 sm:px-0">
            You have enrollments in both live and self-paced courses. Select a pathway below to access your dashboard.
          </p>
        </section>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:gap-10 lg:grid-cols-2 lg:gap-8 xl:gap-10 2xl:gap-12 3xl:gap-16">
          {pathways.map((pathway) => (
            <article
              key={pathway.id}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-gray-100 bg-white shadow-[0_20px_45px_-25px_rgba(30,41,59,0.3)] transition hover:-translate-y-1 hover:shadow-[0_30px_60px_-25px_rgba(79,70,229,0.35)]"
            >
              <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${pathway.accent} opacity-0 transition group-hover:opacity-100`} />
              <div className="flex h-full flex-col justify-between p-4 sm:p-6 md:p-8 lg:p-8 xl:p-10 2xl:p-12 3xl:p-16">
                <div className="flex items-center gap-3 sm:gap-4 md:gap-5 lg:gap-4 xl:gap-5 2xl:gap-6">
                  <span className="inline-flex h-10 w-10 sm:h-12 sm:w-12 md:h-14 md:w-14 lg:h-12 lg:w-12 xl:h-14 xl:w-14 2xl:h-16 2xl:w-16 3xl:h-20 3xl:w-20 items-center justify-center rounded-xl sm:rounded-2xl bg-white shadow-sm flex-shrink-0">
                    <pathway.icon className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7 lg:h-6 lg:w-6 xl:h-7 xl:w-7 2xl:h-8 2xl:w-8 3xl:h-10 3xl:w-10 text-indigo-600" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg sm:text-xl md:text-2xl lg:text-xl xl:text-2xl 2xl:text-3xl 3xl:text-4xl font-semibold text-gray-900 leading-tight">{pathway.title}</h3>
                    <p className="text-xs sm:text-sm md:text-base lg:text-sm xl:text-base 2xl:text-lg 3xl:text-xl text-gray-600 mt-1">{pathway.subtitle}</p>
                  </div>
                </div>

                <div className="mt-4 sm:mt-6 md:mt-8 lg:mt-6 xl:mt-8 2xl:mt-10 3xl:mt-12 flex flex-1 flex-col gap-4 sm:gap-6 md:gap-8 lg:gap-6 xl:gap-8 2xl:gap-10 3xl:gap-12">
                  <div className={`relative flex h-32 sm:h-40 md:h-48 lg:h-40 xl:h-48 2xl:h-56 3xl:h-64 items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl bg-gradient-to-br ${pathway.accent}`}>
                    <div className="relative z-10 flex h-16 w-16 sm:h-20 sm:w-20 md:h-24 md:w-24 lg:h-20 lg:w-20 xl:h-24 xl:w-24 2xl:h-28 2xl:w-28 3xl:h-32 3xl:w-32 items-center justify-center rounded-2xl sm:rounded-3xl bg-white/80 shadow-lg backface-hidden">
                      <pathway.icon className="h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 lg:h-10 lg:w-10 xl:h-12 xl:w-12 2xl:h-14 2xl:w-14 3xl:h-16 3xl:w-16 text-indigo-600" />
                    </div>
                    <span className="absolute -left-8 -top-6 h-32 w-32 rounded-full bg-white/40 blur-3xl" />
                    <span className="absolute -bottom-6 right-0 h-24 w-24 rounded-full bg-white/30 blur-2xl" />
                  </div>

                  <ul className="space-y-2 sm:space-y-3 md:space-y-4 lg:space-y-3 xl:space-y-4 2xl:space-y-5 3xl:space-y-6 text-xs sm:text-sm md:text-base lg:text-sm xl:text-base 2xl:text-lg 3xl:text-xl text-gray-600">
                    {pathway.description.map((item) => (
                      <li key={item} className="flex gap-2 sm:gap-3 md:gap-4 text-left">
                        <CalendarDays className="mt-0.5 sm:mt-1 h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 lg:h-4 lg:w-4 xl:h-5 xl:w-5 2xl:h-6 2xl:w-6 3xl:h-7 3xl:w-7 flex-none text-indigo-500" />
                        <span className="flex-1">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 sm:mt-6 md:mt-8 lg:mt-6 xl:mt-8 2xl:mt-10 3xl:mt-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 rounded-xl sm:rounded-2xl bg-gray-50/80 px-3 sm:px-4 md:px-5 lg:px-4 xl:px-5 2xl:px-6 3xl:px-8 py-3 sm:py-3 md:py-4 lg:py-3 xl:py-4 2xl:py-5 3xl:py-6">
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] sm:text-xs md:text-sm lg:text-xs xl:text-sm 2xl:text-base 3xl:text-lg font-semibold uppercase tracking-widest text-indigo-500 mb-1 sm:mb-2">Outcome Snapshot</p>
                    <p className="text-xs sm:text-sm md:text-base lg:text-sm xl:text-base 2xl:text-lg 3xl:text-xl text-gray-700 leading-relaxed">Get personalized recommendations once you land in the dashboard.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelect(pathway.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-4 sm:px-5 md:px-6 lg:px-5 xl:px-6 2xl:px-8 3xl:px-10 py-2 sm:py-2 md:py-3 lg:py-2 xl:py-3 2xl:py-4 3xl:py-5 text-xs sm:text-sm md:text-base lg:text-sm xl:text-base 2xl:text-lg 3xl:text-xl font-semibold text-white shadow-md transition hover:bg-indigo-700 whitespace-nowrap flex-shrink-0"
                  >
                    {pathway.cta}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
