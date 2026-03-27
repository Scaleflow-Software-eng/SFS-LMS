"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { BookOpen, Play, Download, FileText, Users, Clock, CheckCircle, Lock, Volume2, VolumeX, Maximize, Pause, ArrowLeft, Eye } from "lucide-react"
import Link from "next/link"

function VideoPlayer({ videoUrl, title, onComplete, lessonId, courseId, moduleId }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [volume, setVolume] = useState(1)
  const [showControls, setShowControls] = useState(true)
  const [isCompleted, setIsCompleted] = useState(false)
  const [trackingState, setTrackingState] = useState({
    tracked25: false,
    tracked50: false,
    tracked75: false,
    tracked95: false
  })
  const videoRef = useRef(null)
  const trackingIntervalRef = useRef(null)

  // Send progress to API
  const sendProgressUpdate = async (currentTimeValue, forceCompletion = false) => {
    try {
      if (!currentTimeValue || !duration || !lessonId || !courseId || !moduleId) {
        return
      }

      const durationWatched = Math.floor(currentTimeValue)
      const percentageWatched = (currentTimeValue / duration) * 100
      const shouldMarkComplete = forceCompletion || percentageWatched >= 95

      const accessToken = localStorage.getItem('access_token')
      if (!accessToken) {
        console.error('No access token found')
        return
      }

      const payload = {
        lesson_id: lessonId,
        course_id: courseId,
        module_id: moduleId,
        duration_watched: durationWatched,
        total_duration: Math.floor(duration),
        percentage_watched: Math.round(percentageWatched * 100) / 100,
        is_completed: shouldMarkComplete
      }

      console.log('📤 Tracking progress:', {
        percent: `${Math.round(percentageWatched)}%`,
        watched: `${durationWatched}s/${Math.floor(duration)}s`,
        completed: shouldMarkComplete
      })

      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/video-tracking/progress`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        const data = await response.json()
        console.log('✅ Progress tracked:', data)

        if (data.first_completion && shouldMarkComplete) {
          console.log('🎉 First completion! Streak updated.')
          setIsCompleted(true)
        }
      } else {
        console.error('❌ Track failed:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('❌ Error tracking progress:', error)
    }
  }

  // Setup progress tracking interval
  useEffect(() => {
    if (!videoRef.current || duration === 0) return

    trackingIntervalRef.current = setInterval(() => {
      if (!videoRef.current.paused) {
        const currentTimeValue = videoRef.current.currentTime
        const percentWatched = (currentTimeValue / duration) * 100

        // Track at milestones: 25%, 50%, 75%, 95%
        if (percentWatched >= 25 && !trackingState.tracked25) {
          sendProgressUpdate(currentTimeValue)
          setTrackingState(s => ({ ...s, tracked25: true }))
        } else if (percentWatched >= 50 && !trackingState.tracked50) {
          sendProgressUpdate(currentTimeValue)
          setTrackingState(s => ({ ...s, tracked50: true }))
        } else if (percentWatched >= 75 && !trackingState.tracked75) {
          sendProgressUpdate(currentTimeValue)
          setTrackingState(s => ({ ...s, tracked75: true }))
        } else if (percentWatched >= 95 && !trackingState.tracked95) {
          sendProgressUpdate(currentTimeValue, true)
          setTrackingState(s => ({ ...s, tracked95: true }))
        }
      }
    }, 1000) // Check every second

    return () => {
      if (trackingIntervalRef.current) {
        clearInterval(trackingIntervalRef.current)
      }
    }
  }, [duration, trackingState])

  const togglePlayPause = () => {
    const video = videoRef.current
    if (video) {
      if (isPlaying) {
        video.pause()
      } else {
        video.play()
      }
    }
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (video) {
      video.muted = !video.muted
      setIsMuted(video.muted)
    }
  }

  const handleVolumeChange = (newVolume) => {
    const video = videoRef.current
    if (video) {
      video.volume = newVolume
      setVolume(newVolume)
      setIsMuted(newVolume === 0)
    }
  }

  const handleSeek = (e) => {
    const video = videoRef.current
    if (video) {
      const rect = e.currentTarget.getBoundingClientRect()
      const clickX = e.clientX - rect.left
      const newTime = (clickX / rect.width) * duration
      video.currentTime = newTime
    }
  }

  const toggleFullscreen = () => {
    const video = videoRef.current
    if (video) {
      if (video.requestFullscreen) {
        video.requestFullscreen()
      }
    }
  }

  return (
    <div className="relative bg-black rounded-lg overflow-hidden group">
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-auto max-h-[600px] object-contain"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.target.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
        onEnded={() => sendProgressUpdate(videoRef.current.duration, true)}
        onVolumeChange={(e) => {
          setVolume(e.target.volume)
          setIsMuted(e.target.volume === 0)
        }}
      />

      {/* Custom Controls Overlay */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
      >
        {/* Progress Bar */}
        <div className="absolute bottom-16 left-4 right-4">
          <div className="w-full bg-white/20 rounded-full h-1 cursor-pointer" onClick={handleSeek}>
            <div
              className="bg-white rounded-full h-1 transition-all duration-100"
              style={{ width: `${(currentTime / duration) * 100}%` }}
            />
          </div>
        </div>

        {/* Control Buttons */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={togglePlayPause}
              className="bg-black/70 hover:bg-black/90 text-white border-white/30"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>

            <Button
              size="sm"
              onClick={toggleMute}
              className="bg-black/70 hover:bg-black/90 text-white border-white/30"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>

            {/* Volume Slider */}
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                className="w-16 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, white 0%, white ${volume * 100}%, rgba(255,255,255,0.3) ${volume * 100}%, rgba(255,255,255,0.3) 100%)`
                }}
              />
            </div>

            <Button
              size="sm"
              onClick={toggleFullscreen}
              className="bg-black/70 hover:bg-black/90 text-white border-white/30"
            >
              <Maximize className="w-4 h-4" />
            </Button>

            <div className="flex-1" />

            {/* Time Display */}
            <div className="text-white text-sm mr-4 font-medium drop-shadow-lg">
              {Math.floor(currentTime / 60)}:{Math.floor(currentTime % 60).toString().padStart(2, '0')} /{' '}
              {Math.floor(duration / 60)}:{Math.floor(duration % 60).toString().padStart(2, '0')}
            </div>

            <Button
              size="sm"
              onClick={() => {
                sendProgressUpdate(videoRef.current.duration, true)
                onComplete()
              }}
              className={`font-medium shadow-lg ${
                isCompleted
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              } text-white`}
            >
              {isCompleted ? '✅ Completed' : 'Mark as Complete'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper function to get course type (handles both array and string formats)
const getCourseType = (course) => {
  if (!course) return "self-paced";
  
  // Helper to safely extract string from value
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

export function CourseDetailPage({ courseId, dashboardMode = null }) {
  const [courseData, setCourseData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [mode, setMode] = useState("details") // "details" or "learning"
  const [modeMismatch, setModeMismatch] = useState(false)

  // Detect dashboard mode from URL params or localStorage if not provided
  const [currentDashboardMode, setCurrentDashboardMode] = useState(() => {
    if (dashboardMode) return dashboardMode
    if (typeof window !== 'undefined') {
      // Check URL params first
      const urlParams = new URLSearchParams(window.location.search)
      const urlMode = urlParams.get('mode')
      if (urlMode === 'live' || urlMode === 'self-paced') {
        return urlMode
      }
      // Check localStorage
      const storedMode = localStorage.getItem('dashboardMode')
      if (storedMode === 'live' || storedMode === 'self-paced') {
        return storedMode
      }
      // Check pathname
      if (window.location.pathname.includes('/dashboard/live') || window.location.pathname.includes('/live-classes/dashboard')) {
        return 'live'
      }
    }
    return 'self-paced' // default
  })

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Get access token from localStorage
        const accessToken = localStorage.getItem('access_token')

        if (!accessToken) {
          throw new Error('Authentication required. Please login again.')
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/courses/${courseId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        })

        if (!response.ok) {
          throw new Error(`Failed to fetch course: ${response.status} ${response.statusText}`)
        }

        const data = await response.json()
        
        // Check if course mode matches dashboard mode using helper function
        const courseMode = getCourseType(data)
        // Ensure courseMode is always a string
        const courseModeLower = typeof courseMode === "string" ? courseMode.toLowerCase() : "self-paced"
        const expectedMode = typeof currentDashboardMode === "string" ? currentDashboardMode.toLowerCase() : "self-paced"
        
        // Validate course mode matches dashboard mode
        if (expectedMode === 'live' && courseModeLower !== 'live') {
          setModeMismatch(true)
          setError(`This course is not available in the Live Classes dashboard. This is a ${courseMode || 'self-paced'} course.`)
          setLoading(false)
          return
        } else if (expectedMode === 'self-paced' && courseModeLower === 'live') {
          setModeMismatch(true)
          setError(`This course is not available in the Self-Paced dashboard. This is a live course.`)
          setLoading(false)
          return
        }
        
        setModeMismatch(false)
        setCourseData(data)

        // Set first lesson as selected if in learning mode
        if (data.modules && data.modules.length > 0 && data.modules[0].lessons && data.modules[0].lessons.length > 0) {
          setSelectedLesson(data.modules[0].lessons[0])
        }
      } catch (err) {
        setError(err.message)
        console.error('Error fetching course:', err)
      } finally {
        setLoading(false)
      }
    }

    if (courseId) {
      fetchCourseData()
    }
  }, [courseId, currentDashboardMode])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card className={`${modeMismatch ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'}`}>
          <CardContent className="p-6 text-center">
            <p className={modeMismatch ? 'text-yellow-800' : 'text-red-600'}>
              {modeMismatch ? '⚠️ ' : ''}{error}
            </p>
            {modeMismatch ? (
              <div className="mt-4 space-y-2">
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => {
                    const correctPath = currentDashboardMode === 'live' 
                      ? '/student/dashboard/myCourse?mode=self-paced'
                      : '/student/dashboard/myCourse?mode=live'
                    window.location.href = correctPath
                  }}
                >
                  Go to {currentDashboardMode === 'live' ? 'Self-Paced' : 'Live Classes'} Dashboard
                </Button>
                <Button 
                  variant="ghost" 
                  className="mt-2"
                  onClick={() => window.history.back()}
                >
                  Go Back
                </Button>
              </div>
            ) : (
              <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!courseData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6 text-center">
            <p>Course not found</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Learning Mode - Video Player Interface
  if (mode === "learning" && selectedLesson) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => setMode("details")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Course
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{courseData.title}</h1>
            <p className="text-muted-foreground">{selectedLesson.title}</p>
          </div>
        </div>

        {/* Video Player */}
        <Card>
          <CardContent className="p-0">
            <VideoPlayer
              videoUrl={selectedLesson.video_url}
              title={selectedLesson.title}
              lessonId={selectedLesson.id}
              courseId={courseData.id}
              moduleId={selectedLesson.module_id}
              onComplete={() => {
                // Mark lesson as complete
                console.log("Lesson completed:", selectedLesson.id)
              }}
            />
          </CardContent>
        </Card>

        {/* Completion Alert */}
        {/* This will be displayed when VideoPlayer's isCompleted state is true */}

        {/* Lesson Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>{selectedLesson.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  {selectedLesson.description || "No description available"}
                </p>
                {selectedLesson.duration && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{selectedLesson.duration} minutes</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Lesson List Sidebar */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Course Lessons</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {courseData.modules.map((module) => (
                <div key={module.id} className="space-y-2">
                  <h4 className="font-medium text-sm">{module.title}</h4>
                  {module.lessons.map((lesson) => (
                    <Button
                      key={lesson.id}
                      variant={selectedLesson.id === lesson.id ? "default" : "ghost"}
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setSelectedLesson(lesson)}
                    >
                      <Play className="w-3 h-3 mr-2" />
                      {lesson.title}
                    </Button>
                  ))}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // Details Mode - Course Overview
  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/student/dashboard/myCourse" className="hover:text-foreground">
          Courses
        </Link>
        <span>/</span>
        <span>{courseData.title}</span>
      </div>

      {/* Course Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg" />
        <div className="relative bg-white/10 backdrop-blur-sm rounded-lg p-8 text-white">
          <div className="flex items-start justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  {getCourseType(courseData) === 'live' ? 'Live' : 'Self-Paced'}
                </Badge>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  Beginner
                </Badge>
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                  Active
                </Badge>
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">{courseData.title}</h1>
                <p className="text-white/90">{courseData.description}</p>
              </div>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage src="/placeholder.svg" />
                    <AvatarFallback>{courseData.created_by}</AvatarFallback>
                  </Avatar>
                  <span className="text-sm">By {courseData.created_by}</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm">{courseData.modules?.length || 0} Modules</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">
                    {courseData.modules?.reduce((total, module) => total + (module.lessons?.length || 0), 0) || 0} Lessons
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button
          size="lg"
          onClick={() => setMode("learning")}
          className="bg-gradient-to-r from-blue-600 to-purple-600"
        >
          <Play className="w-4 h-4 mr-2" />
          Start Learning
        </Button>
        <Button size="lg" variant="outline">
          <Eye className="w-4 h-4 mr-2" />
          View Details
        </Button>
      </div>

      {/* Course Content */}
      <Tabs defaultValue="modules" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="modules">Modules & Lessons</TabsTrigger>
          <TabsTrigger value="overview">Course Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="space-y-6">
          {courseData.modules?.map((module) => (
            <Card key={module.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Module {module.order_no}: {module.title}
                </CardTitle>
                {module.description && (
                  <p className="text-muted-foreground">{module.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {module.lessons?.map((lesson, index) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between p-4 rounded-lg border bg-gray-50 dark:bg-gray-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium">{lesson.title}</h4>
                          {lesson.description && (
                            <p className="text-sm text-muted-foreground">{lesson.description}</p>
                          )}
                          {lesson.duration && (
                            <p className="text-xs text-muted-foreground">{lesson.duration} min</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedLesson(lesson)
                            setMode("learning")
                          }}
                        >
                          <Play className="w-4 h-4 mr-2" />
                          Watch
                        </Button>
                      </div>
                    </div>
                  )) || (
                    <p className="text-muted-foreground text-center py-4">No lessons available</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )) || (
            <Card>
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">No modules available</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Course Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Course Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Modules:</span>
                      <span>{courseData.modules?.length || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Lessons:</span>
                      <span>{courseData.modules?.reduce((total, module) => total + (module.lessons?.length || 0), 0) || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Duration:</span>
                      <span>{courseData.duration_value} {courseData.duration_interval}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Instructor</h4>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src="/placeholder.svg" />
                      {/* <AvatarFallback>{courseData.created_by}</AvatarFallback> */}
                      MLG
                    </Avatar>
                    <div>
                      {/* <p className="font-medium">{courseData.created_by}</p> */}
                      <p>My Language Guru</p>
                      {/* <p className="text-sm text-muted-foreground">Course Instructor</p> */}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
