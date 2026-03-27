"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Flame, Trophy, BookOpen, Clock, Star, ChevronRight, Award, Target, Play, Loader2, AlertCircle, History, TrendingUp } from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:9020/api/v1"

// ✅ CORRECT API ENDPOINTS (All implemented in backend)
const API_ENDPOINTS = {
  myStreak: `${API_BASE_URL}/video-tracking/streaks/my-streak`,
  myProgress: `${API_BASE_URL}/video-tracking/progress/my-progress`,
  watchHistory: `${API_BASE_URL}/video-tracking/history/my-history`,
  leaderboard: `${API_BASE_URL}/video-tracking/leaderboard/streaks`,
  currentCourse: `${API_BASE_URL}/enrollments/me`,
  reminders: `${API_BASE_URL}/student/reminders`,
  achievements: `${API_BASE_URL}/student/achievements`,
  studentLeaderboard: `${API_BASE_URL}/student/leaderboard/streaks`,
  recommended: `${API_BASE_URL}/student/recommended-courses`,
  courseProgress: (courseId) => `${API_BASE_URL}/video-tracking/progress/course/${courseId}`,
  updateProgress: `${API_BASE_URL}/video-tracking/progress`
}

export function DashboardHome() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [stats, setStats] = useState({
    currentStreak: { value: "0 Days", subtitle: "Keep going!" },
    learningGoal: { value: "0", subtitle: "Not set" },
    latestGrade: { value: "N/A", subtitle: "No grades yet" },
    courseProgress: { value: "0%", subtitle: "Overall" }
  })
  
  const [currentCourse, setCurrentCourse] = useState(null)
  const [reminders, setReminders] = useState([])
  const [achievements, setAchievements] = useState([])
  const [leaderboard, setLeaderboard] = useState({ rank: "N/A", description: "Complete courses to rank" })
  const [recommendedCourses, setRecommendedCourses] = useState([])
  const [overallProgress, setOverallProgress] = useState(0)
  
  // ✅ Video tracking API data
  const [streakData, setStreakData] = useState({ current_streak: 0, longest_streak: 0 })
  const [progressStats, setProgressStats] = useState({ 
    total_videos: 0,
    completed_videos: 0,
    average_percentage: 0,
    total_watch_time: 0
  })
  const [watchHistory, setWatchHistory] = useState([])
  const [topStudents, setTopStudents] = useState([])

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)
      setError(null)
      await Promise.all([
        fetchMyStreak(),
        fetchMyProgress(),
        fetchWatchHistory(),
        fetchProgressLeaderboard(),
        fetchCurrentCourse(),
        fetchReminders(),
        fetchAchievements(),
        fetchLeaderboard(),
        fetchRecommendedCourses()
      ])
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError(err.message || 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  // ============================================
  // 1️⃣ FETCH STREAK DATA ✅
  // ============================================
  const fetchMyStreak = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!token) {
        console.warn('No auth token found')
        setStreakData({ current_streak: 0, longest_streak: 0 })
        return
      }

      const response = await fetch(API_ENDPOINTS.myStreak, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      // ✅ 404 is OK - means no streak data yet (new student)
      if (response.status === 404) {
        setStreakData({ current_streak: 0, longest_streak: 0 })
        setStats(prev => ({
          ...prev,
          currentStreak: {
            value: "0 Days",
            subtitle: "Keep going!"
          }
        }))
        return
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch streak: ${response.status}`)
      }

      const data = await response.json()
      setStreakData({
        current_streak: data.current_streak || 0,
        longest_streak: data.longest_streak || 0
      })
      
      // Update stats with streak data
      setStats(prev => ({
        ...prev,
        currentStreak: {
          value: `${data.current_streak || 0} Days`,
          subtitle: `Longest: ${data.longest_streak || 0} days`
        }
      }))
    } catch (error) {
      console.error('Error fetching streak:', error)
      setStreakData({ current_streak: 0, longest_streak: 0 })
    }
  }

  // ============================================
  // 2️⃣ FETCH PROGRESS DATA ✅
  // ============================================
  const fetchMyProgress = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!token) {
        console.warn('No auth token found')
        setProgressStats({
          total_videos: 0,
          completed_videos: 0,
          average_percentage: 0,
          total_watch_time: 0
        })
        return
      }

      const response = await fetch(API_ENDPOINTS.myProgress, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      // ✅ 404 is OK - means no progress data yet
      if (response.status === 404) {
        setProgressStats({
          total_videos: 0,
          completed_videos: 0,
          average_percentage: 0,
          total_watch_time: 0
        })
        setStats(prev => ({
          ...prev,
          courseProgress: {
            value: "0%",
            subtitle: "Overall"
          },
          latestGrade: {
            value: "N/A",
            subtitle: "No progress yet"
          }
        }))
        return
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch progress: ${response.status}`)
      }

      const data = await response.json()
      
      // ✅ Backend returns these fields:
      // - total_videos
      // - completed_videos
      // - in_progress_videos
      // - not_started_videos
      // - average_percentage
      // - total_watch_time (in minutes)
      // - average_watch_time_per_video
      
      setProgressStats({
        total_videos: data.total_videos || 0,
        completed_videos: data.completed_videos || 0,
        average_percentage: data.average_percentage || 0,
        total_watch_time: data.total_watch_time || 0
      })
      
      // Calculate overall progress percentage
      const progressPercentage = data.total_videos > 0 
        ? Math.round((data.completed_videos / data.total_videos) * 100)
        : (data.average_percentage || 0)
      
      setOverallProgress(progressPercentage)
      
      // Update stats with progress data
      setStats(prev => ({
        ...prev,
        courseProgress: {
          value: `${Math.round(data.average_percentage || 0)}%`,
          subtitle: `${data.completed_videos || 0}/${data.total_videos || 0} videos`
        },
        latestGrade: {
          value: data.average_percentage ? `${Math.round(data.average_percentage)}%` : "N/A",
          subtitle: data.average_percentage ? "Average Progress" : "No progress yet"
        }
      }))
    } catch (error) {
      console.error('Error fetching progress:', error)
      setProgressStats({
        total_videos: 0,
        completed_videos: 0,
        average_percentage: 0,
        total_watch_time: 0
      })
    }
  }

  // ============================================
  // 3️⃣ FETCH WATCH HISTORY ✅
  // ============================================
  const fetchWatchHistory = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!token) {
        setWatchHistory([])
        return
      }

      const response = await fetch(API_ENDPOINTS.watchHistory, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      // ✅ 404 is OK - means no history yet
      if (response.status === 404) {
        setWatchHistory([])
        return
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch history: ${response.status}`)
      }

      const data = await response.json()
      
      // ✅ Backend returns array directly with fields:
      // - id, lesson_id, lesson_title, course_id, course_title
      // - duration_watched, total_duration, percentage_watched
      // - is_completed, watched_date, last_watched_at
      
      const history = Array.isArray(data) ? data : []
      setWatchHistory(history.slice(0, 5)) // Show last 5 items
    } catch (error) {
      console.error('Error fetching watch history:', error)
      setWatchHistory([])
    }
  }
  // ============================================
  // 4️⃣ FETCH LEADERBOARD ✅
  // ============================================
  const fetchProgressLeaderboard = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!token) {
        setTopStudents([])
        return
      }

      const limit = 10
      const url = `${API_ENDPOINTS.leaderboard}?limit=${limit}`
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      // ✅ 404 is OK - means no leaderboard data yet
      if (response.status === 404) {
        setTopStudents([])
        return
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch leaderboard: ${response.status}`)
      }

      const data = await response.json()
      
      // ✅ Backend returns array with fields:
      // - rank, user_id, first_name, last_name, email
      // - current_streak, longest_streak
      // - total_videos_completed, total_watch_time
      // - days_active, avatar
      
      const students = Array.isArray(data) ? data : []
      setTopStudents(students.slice(0, 10))
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      setTopStudents([])
    }
  }


  const fetchCurrentCourse = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.currentCourse, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token') || localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) {
        if (response.status === 404) {
          setCurrentCourse(null)
          return
        }
        throw new Error('Failed to fetch current course')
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
      
      // Find the most recent active enrollment (or first active one)
      const activeEnrollment = enrollmentsArray.find(
        (enrollment) => enrollment.status === 'active' || enrollment.status === 'in_progress'
      ) || enrollmentsArray[0] // Fallback to first enrollment if no active one
      
      if (activeEnrollment) {
        const course = activeEnrollment.courses || activeEnrollment.course || {}
        const progress = activeEnrollment.progress || activeEnrollment.completion_percentage || 0
        
        // Extract module/lesson information if available
        const currentModule = activeEnrollment.current_module || activeEnrollment.module || null
        const currentLesson = activeEnrollment.current_lesson || activeEnrollment.lesson || null
        
        setCurrentCourse({
          id: course.id || activeEnrollment.course_id,
          title: course.title || course.name || 'Untitled Course',
          module: currentModule?.title || currentModule?.name || 'Getting Started',
          moduleNumber: currentModule?.number || currentModule?.order || 'Module 1',
          progress: Math.round(progress),
          progressText: `${Math.round(progress)}% Complete`,
          course: course
        })
      } else {
        setCurrentCourse(null)
      }
      
    } catch (error) {
      console.error('Error fetching current course:', error)
      setCurrentCourse(null)
    }
  }

  const fetchReminders = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.reminders, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token') || localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) throw new Error('Failed to fetch reminders')
      
      const data = await response.json()
      setReminders(data.reminders || [])
      
    } catch (error) {
      console.error('Error fetching reminders:', error)
      setReminders([])
    }
  }

  const fetchAchievements = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.achievements, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token') || localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) throw new Error('Failed to fetch achievements')
      
      const data = await response.json()
      setAchievements(data.achievements || [])
      
    } catch (error) {
      console.error('Error fetching achievements:', error)
      setAchievements([])
    }
  }

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.studentLeaderboard, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token') || localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) {
        if (response.status === 404) {
          setLeaderboard({
            rank: "N/A",
            description: "Complete courses to rank"
          })
          return
        }
        throw new Error('Failed to fetch leaderboard')
      }
      
      const data = await response.json()
      setLeaderboard({
        rank: data.currentRank || "N/A",
        description: data.description || "Complete courses to rank"
      })
      
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
      setLeaderboard({
        rank: "N/A",
        description: "Complete courses to rank"
      })
    }
  }

  const fetchRecommendedCourses = async () => {
    try {
      const response = await fetch(API_ENDPOINTS.recommended, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token') || localStorage.getItem('authToken')}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (!response.ok) throw new Error('Failed to fetch recommended courses')
      
      const data = await response.json()
      setRecommendedCourses(data.courses || [])
      
    } catch (error) {
      console.error('Error fetching recommended courses:', error)
      setRecommendedCourses([])
    }
  }

  const handleContinueLearning = async () => {
    if (!currentCourse?.id) return
    
    try {
      window.location.href = `/student/dashboard/myCourse/${currentCourse.id}`
    } catch (error) {
      console.error('Error continuing course:', error)
    }
  }

  const handleViewLeaderboard = () => {
    window.location.href = '/dashboard/leaderboard'
  }

  const handleCourseClick = (courseId) => {
    window.location.href = `/courses/${courseId}`
  }

  const getIconComponent = (iconName) => {
    const icons = {
      clock: Clock,
      book: BookOpen,
      trophy: Trophy,
      award: Award,
      star: Star
    }
    return icons[iconName] || BookOpen
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <p className="mt-4 text-lg font-semibold text-gray-900">Failed to load dashboard</p>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
          <Button 
            onClick={fetchAllData}
            className="mt-4 bg-blue-600 hover:bg-blue-700"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back</h1>
        <p className="text-muted-foreground mt-1">Your personalized learning journey awaits</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200 dark:from-orange-900/20 dark:to-red-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Current Streak</p>
                <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{stats.currentStreak.value}</p>
                <p className="text-xs text-orange-600/70 dark:text-orange-400/70">{stats.currentStreak.subtitle}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Learning Goal</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{stats.learningGoal.value}</p>
                <p className="text-xs text-blue-600/70 dark:text-blue-400/70">{stats.learningGoal.subtitle}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 dark:from-green-900/20 dark:to-emerald-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 dark:text-green-400">Latest Grades</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.latestGrade.value}</p>
                <p className="text-xs text-green-600/70 dark:text-green-400/70">{stats.latestGrade.subtitle}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <Star className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 dark:from-purple-900/20 dark:to-pink-900/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Course Progress</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{stats.courseProgress.value}</p>
                <p className="text-xs text-purple-600/70 dark:text-purple-400/70">{stats.courseProgress.subtitle}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Course Progress if not needed lets remove It*/}
      {/* <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Overall Course Completion
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
            {overallProgress === 0 && (
              <p className="text-sm text-muted-foreground text-center">Start a course to see your progress</p>
            )}
          </div>
        </CardContent>
      </Card> */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Course */}
        <Card>
          <CardHeader>
            <CardTitle>Continue Learning</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentCourse ? (
              <>
                <div className="bg-slate-800 p-6 rounded-lg text-white">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-slate-700 rounded-lg flex items-center justify-center">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-300">{currentCourse.moduleNumber || "Module 1"}</p>
                      <p className="text-xs text-slate-400">{currentCourse.progressText || "0% Complete"}</p>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{currentCourse.title}</h3>
                  <p className="text-slate-200 mb-4">{currentCourse.module || "Getting Started"}</p>
                  <div className="w-full bg-slate-700 rounded-full h-2 mb-4">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${currentCourse.progress || 0}%` }}></div>
                  </div>
                </div>
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleContinueLearning}
                >
                  Continue Learning
                </Button>
              </>
            ) : (
              <div className="bg-slate-100 dark:bg-slate-800 p-6 rounded-lg text-center">
                <BookOpen className="w-12 h-12 mx-auto mb-4 text-slate-400" />
                <p className="text-slate-600 dark:text-slate-400 mb-4">No active course</p>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => window.location.href = '/courses'}
                >
                  Browse Courses
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Reminders */}
        <Card>
          <CardHeader>
            <CardTitle>Reminders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reminders.length > 0 ? (
              reminders.map((reminder) => {
                const IconComponent = getIconComponent(reminder.icon)
                const colorClasses = {
                  blue: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400",
                  green: "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400",
                  orange: "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400"
                }
                
                return (
                  <div key={reminder.id} className={`flex items-center gap-3 p-3 rounded-lg ${colorClasses[reminder.color] || colorClasses.blue}`}>
                    <IconComponent className="w-4 h-4" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{reminder.title}</p>
                      <p className="text-xs text-muted-foreground">{reminder.subtitle}</p>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-sm text-muted-foreground">No reminders yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Gamification */}
      <Card>
        <CardHeader>
          <CardTitle>Achievements</CardTitle>
        </CardHeader>
        <CardContent>
          {achievements.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {achievements.map((achievement) => {
                const IconComponent = getIconComponent(achievement.icon)
                const colorClasses = {
                  yellow: {
                    bg: "bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20",
                    border: "border-yellow-200 dark:border-yellow-800",
                    iconBg: "bg-yellow-100 dark:bg-yellow-900/30",
                    iconColor: "text-yellow-600 dark:text-yellow-400",
                    textColor: "text-yellow-700 dark:text-yellow-300",
                    subtitleColor: "text-yellow-600/70 dark:text-yellow-400/70"
                  },
                  blue: {
                    bg: "bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20",
                    border: "border-blue-200 dark:border-blue-800",
                    iconBg: "bg-blue-100 dark:bg-blue-900/30",
                    iconColor: "text-blue-600 dark:text-blue-400",
                    textColor: "text-blue-700 dark:text-blue-300",
                    subtitleColor: "text-blue-600/70 dark:text-blue-400/70"
                  },
                  green: {
                    bg: "bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20",
                    border: "border-green-200 dark:border-green-800",
                    iconBg: "bg-green-100 dark:bg-green-900/30",
                    iconColor: "text-green-600 dark:text-green-400",
                    textColor: "text-green-700 dark:text-green-300",
                    subtitleColor: "text-green-600/70 dark:text-green-400/70"
                  }
                }
                
                const colors = colorClasses[achievement.color] || colorClasses.yellow
                
                return (
                  <div key={achievement.id} className={`${colors.bg} p-4 rounded-lg border ${colors.border}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 ${colors.iconBg} rounded-lg flex items-center justify-center`}>
                        <IconComponent className={`w-6 h-6 ${colors.iconColor}`} />
                      </div>
                      <div>
                        <p className={`font-semibold ${colors.textColor}`}>{achievement.title}</p>
                        <p className={`text-xs ${colors.subtitleColor}`}>{achievement.subtitle}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-sm text-muted-foreground">No achievements yet</p>
              <p className="text-xs text-muted-foreground mt-1">Complete lessons to earn achievements</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Leaderboard Preview */}
      {/* <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Leaderboard Preview</CardTitle>
          <Button variant="outline" size="sm" onClick={handleViewLeaderboard}>
            View Full Leaderboard
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="bg-emerald-800 p-6 rounded-lg text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-200 mb-2">{leaderboard.description}</p>
                <p className="text-2xl font-bold text-white">Current Rank: {leaderboard.rank}</p>
              </div>
              <div className="w-16 h-16 bg-emerald-700 rounded-full flex items-center justify-center">
                <Trophy className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card> */}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Watch History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Recent Watch History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {watchHistory.length > 0 ? (
              <div className="space-y-3">
                {watchHistory.map((item, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Play className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {item.lesson_title || item.title || item.lesson_name || "Untitled Lesson"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {item.course_title || item.course_name || "Course"}
                        {item.module_title && ` • ${item.module_title}`}
                      </p>
                      {(item.watched_date || item.last_watched_at || item.watched_at) && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          {new Date(item.watched_date || item.last_watched_at || item.watched_at).toLocaleDateString()} at {new Date(item.watched_date || item.last_watched_at || item.watched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                      {(item.percentage_watched !== undefined || item.progress_percentage !== undefined) && (
                        <div className="mt-2">
                          <Progress value={item.percentage_watched || item.progress_percentage || 0} className="h-1" />
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {Math.round(item.percentage_watched || item.progress_percentage || 0)}% watched
                            {item.duration_watched && item.total_duration && (
                              <span className="ml-2">
                                ({Math.round(item.duration_watched)}/{Math.round(item.total_duration)}s)
                              </span>
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <History className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-sm text-muted-foreground">No watch history yet</p>
                <p className="text-xs text-muted-foreground mt-1">Start watching lessons to see your history</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Students Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Top Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topStudents.length > 0 ? (
              <div className="space-y-2">
                {topStudents.map((student, index) => (
                  <div 
                    key={index}
                    className={`flex items-center gap-3 p-3 rounded-lg ${
                      index === 0 
                        ? 'bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800' 
                        : index === 1
                        ? 'bg-gradient-to-r from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 border border-gray-200 dark:border-gray-800'
                        : index === 2
                        ? 'bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border border-orange-200 dark:border-orange-800'
                        : 'bg-slate-50 dark:bg-slate-800'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                      index === 0 
                        ? 'bg-yellow-500 text-white' 
                        : index === 1
                        ? 'bg-gray-400 text-white'
                        : index === 2
                        ? 'bg-orange-500 text-white'
                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    }`}>
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {student.name || student.first_name || student.username || `Student ${index + 1}`}
                        {student.last_name && ` ${student.last_name}`}
                      </p>
                      <div className="flex items-center gap-4 mt-1">
                        {student.total_videos_completed !== undefined && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {student.total_videos_completed} videos
                          </p>
                        )}
                        {student.current_streak !== undefined && (
                          <p className="text-xs text-orange-600 dark:text-orange-400 flex items-center gap-1">
                            <Flame className="w-3 h-3" />
                            {student.current_streak} days
                          </p>
                        )}
                        {student.total_watch_time !== undefined && (
                          <p className="text-xs text-blue-600 dark:text-blue-400">
                            {Math.round(student.total_watch_time)} min
                          </p>
                        )}
                      </div>
                    </div>
                    {student.rank && (
                      <div className="text-right flex-shrink-0">
                        <p className="text-xs font-semibold text-gray-600 dark:text-gray-400">#{student.rank}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Trophy className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p className="text-sm text-muted-foreground">No leaderboard data yet</p>
                <p className="text-xs text-muted-foreground mt-1">Complete courses to see rankings</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommended Content */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended for You</CardTitle>
        </CardHeader>
        <CardContent>
          {recommendedCourses.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendedCourses.map((course) => (
                <div 
                  key={course.id}
                  className={`${course.bgColor} p-4 rounded-lg text-white group cursor-pointer hover:scale-105 transition-transform`}
                  onClick={() => handleCourseClick(course.id)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-8 h-8 ${course.iconBg} rounded-lg flex items-center justify-center`}>
                      <BookOpen className="w-4 h-4 text-white" />
                    </div>
                    <div className={`text-xs ${course.textColor}`}>{course.level}</div>
                  </div>
                  <p className="font-semibold text-white">{course.title}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-sm text-muted-foreground">No recommendations yet</p>
              <p className="text-xs text-muted-foreground mt-1">Start a course to get personalized recommendations</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}