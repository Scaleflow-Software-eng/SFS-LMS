"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Bar, BarChart } from "recharts"
import { Download, Award, Trophy, Medal, Star, Loader2, AlertCircle, FileText, BookOpen, TrendingUp, Video, Activity, Target, Flame } from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const API_ENDPOINTS = {
  dashboard: `${API_BASE_URL}/reports/student/dashboard`,
  courseProgress: `${API_BASE_URL}/reports/student/course-progress`,
  assessmentPerformance: `${API_BASE_URL}/reports/student/assessment-performance`,
  videoReport: `${API_BASE_URL}/reports/student/video-report`,
  activityReport: (days = 30) => `${API_BASE_URL}/reports/student/activity-report?days=${days}`,
  skillsReport: `${API_BASE_URL}/reports/student/skills-report`,
}

// Helper function to get grade from percentage
const getGradeFromPercentage = (percentage) => {
  if (percentage >= 90) return "A"
  if (percentage >= 80) return "B+"
  if (percentage >= 70) return "B"
  if (percentage >= 60) return "C+"
  if (percentage >= 50) return "C"
  return "D"
}

// Helper function to get learning level
const getLearningLevel = (percentage) => {
  if (percentage >= 90) return "Expert"
  if (percentage >= 75) return "Advanced"
  if (percentage >= 50) return "Intermediate"
  if (percentage >= 25) return "Beginner"
  return "Starting"
}

export function ReportsPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Dashboard data
  const [dashboardData, setDashboardData] = useState(null)
  
  // Detailed reports
  const [courseProgressData, setCourseProgressData] = useState([])
  const [assessmentData, setAssessmentData] = useState([])
  const [videoData, setVideoData] = useState(null)
  const [activityData, setActivityData] = useState(null)
  const [skillsData, setSkillsData] = useState(null)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) {
        setError("Please login to view your reports")
        setLoading(false)
        return
      }

      // Fetch all reports in parallel, but don't fail if one fails
      // This ensures other sections are still visible even if one API call fails
      await Promise.allSettled([
        fetchDashboard(),
        fetchCourseProgress(),
        fetchAssessmentPerformance(),
        fetchVideoReport(),
        fetchActivityReport(),
        fetchSkillsReport()
      ])
    } catch (err) {
      console.error('Error fetching reports data:', err)
      // Don't set global error - let individual sections handle their own errors
    } finally {
      setLoading(false)
    }
  }

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) return

      const response = await fetch(API_ENDPOINTS.dashboard, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Your session has expired. Please login again.")
        }
        if (response.status === 403) {
          throw new Error("You don't have permission to view reports. Only students can access their reports.")
        }
        if (response.status === 404) {
          setDashboardData(null)
          return
        }
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.detail || 'Failed to fetch dashboard report')
      }

      const data = await response.json()
      setDashboardData(data.report || data)
    } catch (error) {
      console.error('Error fetching dashboard:', error)
      // Don't set global error, just log it and set data to null
      // This allows other sections to still display
      setDashboardData(null)
    }
  }

  const fetchCourseProgress = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) return

      const response = await fetch(API_ENDPOINTS.courseProgress, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          setCourseProgressData([])
          return
        }
        throw new Error('Failed to fetch course progress')
      }

      const data = await response.json()
      setCourseProgressData(data.courses || data || [])
    } catch (error) {
      console.error('Error fetching course progress:', error)
      setCourseProgressData([])
    }
  }

  const fetchAssessmentPerformance = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) return

      const response = await fetch(API_ENDPOINTS.assessmentPerformance, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          setAssessmentData([])
          return
        }
        throw new Error('Failed to fetch assessment performance')
      }

      const data = await response.json()
      setAssessmentData(data.assessments || data.history || data || [])
    } catch (error) {
      console.error('Error fetching assessment performance:', error)
      setAssessmentData([])
    }
  }

  const fetchVideoReport = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) return

      const response = await fetch(API_ENDPOINTS.videoReport, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          setVideoData(null)
          return
        }
        throw new Error('Failed to fetch video report')
      }

      const data = await response.json()
      // Handle different response formats
      setVideoData(data.video_report || data)
    } catch (error) {
      console.error('Error fetching video report:', error)
      setVideoData(null)
    }
  }

  const fetchActivityReport = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) return

      const response = await fetch(API_ENDPOINTS.activityReport(30), {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          setActivityData(null)
          return
        }
        throw new Error('Failed to fetch activity report')
      }

      const data = await response.json()
      setActivityData(data)
    } catch (error) {
      console.error('Error fetching activity report:', error)
      setActivityData(null)
    }
  }

  const fetchSkillsReport = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) return

      const response = await fetch(API_ENDPOINTS.skillsReport, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          setSkillsData(null)
          return
        }
        throw new Error('Failed to fetch skills report')
      }

      const data = await response.json()
      setSkillsData(data)
    } catch (error) {
      console.error('Error fetching skills report:', error)
      setSkillsData(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports & Certificates</h1>
          <p className="text-muted-foreground mt-1">Your comprehensive learning analytics</p>
        </div>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-muted-foreground">Loading your reports...</p>
          </div>
        </div>
      </div>
    )
  }

  // Don't block the entire page if there's an error
  // Show error banner but still display available data

  const overallProgress = dashboardData?.overall?.progress_percentage || 0
  const learningLevel = dashboardData?.overall?.learning_level || getLearningLevel(overallProgress)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports & Certificates</h1>
        <p className="text-muted-foreground mt-1">Your comprehensive learning analytics</p>
      </div>

      {/* Error Banner - Show if there's a global error, but don't block the page */}
      {error && (
        <Card className="bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                    Some reports couldn't be loaded
                  </p>
                  <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">{error}</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={fetchAllData}
                className="border-yellow-300 text-yellow-700 hover:bg-yellow-100"
              >
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Overview */}
      {dashboardData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Overall Progress</p>
                  <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{overallProgress.toFixed(1)}%</p>
                  <p className="text-xs text-blue-600/70 dark:text-blue-400/70">{learningLevel}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 dark:from-green-900/20 dark:to-emerald-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">Courses</p>
                  <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                    {dashboardData.courses?.completed || 0}/{dashboardData.courses?.total_enrolled || 0}
                  </p>
                  <p className="text-xs text-green-600/70 dark:text-green-400/70">
                    {dashboardData.courses?.completion_percentage || 0}% completed
                  </p>
                </div>
                <BookOpen className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 dark:from-purple-900/20 dark:to-pink-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400">Assessments</p>
                  <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                    {dashboardData.assessments?.passed || 0}/{dashboardData.assessments?.total_taken || 0}
                  </p>
                  <p className="text-xs text-purple-600/70 dark:text-purple-400/70">
                    {dashboardData.assessments?.pass_rate || 0}% pass rate
                  </p>
                </div>
                <Target className="w-8 h-8 text-purple-600 dark:text-purple-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200 dark:from-orange-900/20 dark:to-red-900/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 dark:text-orange-400">Videos Watched</p>
                  <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                    {dashboardData.videos?.total_watched || 0}
                  </p>
                  <p className="text-xs text-orange-600/70 dark:text-orange-400/70">
                    {dashboardData.videos?.completion_rate || 0}% completion
                  </p>
                </div>
                <Video className="w-8 h-8 text-orange-600 dark:text-orange-400" />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800">
          <CardContent className="p-8 text-center">
            <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Dashboard data not available</p>
            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
              Complete courses and assessments to see your dashboard statistics
            </p>
          </CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {/* Course Progress */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Course Progress</h2>
          {courseProgressData.length > 0 ? (
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {courseProgressData.map((course, index) => {
                    const progress = course.completion_percentage || course.progress || 0
                    const grade = course.grade || getGradeFromPercentage(progress)
                    const courseName = course.course_name || course.title || course.name || `Course ${index + 1}`
                    
                    return (
                      <div key={course.course_id || course.id || index} className="flex items-center justify-between py-2">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900 dark:text-white">{courseName}</h3>
                          <p className="text-sm text-muted-foreground">
                            {course.modules_completed || 0} modules • {course.lessons_completed || 0} lessons
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-gray-900 dark:text-white">{grade}</span>
                          <div className="w-24">
                            <Progress value={progress} className="h-2" />
                          </div>
                          <span className="text-sm text-muted-foreground w-12">{progress.toFixed(0)}%</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800">
              <CardContent className="p-8 text-center">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No course progress available yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                  Enroll in courses and start learning to see your progress here
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Assessment Performance */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Assessment Performance</h2>
          {dashboardData?.assessments && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Average Score</p>
                  <p className="text-2xl font-bold">{dashboardData.assessments.average_score?.toFixed(1) || 0}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Best Score</p>
                  <p className="text-2xl font-bold text-green-600">{dashboardData.assessments.best_score || 0}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">Pass Rate</p>
                  <p className="text-2xl font-bold">{dashboardData.assessments.pass_rate || 0}%</p>
                </CardContent>
              </Card>
            </div>
          )}
          {assessmentData.length > 0 ? (
            <Card>
              <CardContent className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 font-medium text-gray-900 dark:text-white">Assessment</th>
                        <th className="text-left py-3 font-medium text-gray-900 dark:text-white">Date</th>
                        <th className="text-left py-3 font-medium text-gray-900 dark:text-white">Score</th>
                        <th className="text-left py-3 font-medium text-gray-900 dark:text-white">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {assessmentData.map((assessment, index) => {
                        const assessmentName = assessment.assessment_name || assessment.title || assessment.name || `Assessment ${index + 1}`
                        const date = assessment.date || assessment.completed_date || assessment.created_at || 'N/A'
                        const score = assessment.score || assessment.percentage || 0
                        const totalMarks = assessment.total_marks || 100
                        const passed = assessment.passed || assessment.result === 'Passed' || (score >= 50)
                        
                        return (
                          <tr key={assessment.id || index} className="border-b">
                            <td className="py-3 text-gray-900 dark:text-white">{assessmentName}</td>
                            <td className="py-3 text-muted-foreground">{new Date(date).toLocaleDateString()}</td>
                            <td className="py-3 text-gray-900 dark:text-white">{score}/{totalMarks} ({assessment.percentage || ((score/totalMarks)*100).toFixed(1)}%)</td>
                            <td className="py-3">
                              <Badge
                                variant="secondary"
                                className={passed 
                                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
                                }
                              >
                                {passed ? 'Passed' : 'Failed'}
                              </Badge>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-gray-50 border-gray-200 dark:bg-gray-900/20 dark:border-gray-800">
              <CardContent className="p-8 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">No assessment history available yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                  Complete assessments to see your performance history here
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Video Report */}
        {videoData && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Video Watching Report</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Video Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Videos Started</p>
                      <p className="text-2xl font-bold">{videoData.summary?.total_videos_started || videoData.total_videos_started || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Videos Completed</p>
                      <p className="text-2xl font-bold text-green-600">{videoData.summary?.total_videos_completed || videoData.total_videos_completed || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Completion Rate</p>
                      <p className="text-2xl font-bold">{videoData.summary?.completion_rate || videoData.completion_rate || 0}%</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Watch Time</p>
                      <p className="text-2xl font-bold">
                        {videoData.summary?.total_watch_time_minutes 
                          ? `${(videoData.summary.total_watch_time_minutes / 60).toFixed(1)} hours`
                          : videoData.total_watch_time_minutes 
                            ? `${(videoData.total_watch_time_minutes / 60).toFixed(1)} hours`
                            : '0 hours'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Average per Video</p>
                      <p className="text-2xl font-bold">
                        {(videoData.summary?.average_watch_per_video_minutes || videoData.average_watch_per_video || 0).toFixed(2)} min
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Video Details</CardTitle>
                </CardHeader>
                <CardContent>
                  {videoData.videos && videoData.videos.length > 0 ? (
                    <div className="space-y-3 max-h-[400px] overflow-y-auto">
                      {videoData.videos.map((video, index) => (
                        <div key={video.video_id || index} className="border rounded-lg p-3">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                                {video.video_name || `Video ${index + 1}`}
                              </h4>
                              <p className="text-xs text-muted-foreground mt-1">
                                Last watched: {new Date(video.last_watched_at).toLocaleDateString()}
                              </p>
                            </div>
                            {video.completed && (
                              <Badge className="bg-green-600 text-xs">Completed</Badge>
                            )}
                          </div>
                          <div className="mt-2 space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">Watch Time</span>
                              <span className="font-medium">{video.watch_time_minutes?.toFixed(2) || 0} min</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">Duration</span>
                              <span className="font-medium">{video.total_duration_minutes?.toFixed(2) || 0} min</span>
                            </div>
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-xs mb-1">
                                <span className="text-muted-foreground">Completion</span>
                                <span className="font-medium">{video.completion_percentage || 0}%</span>
                              </div>
                              <Progress value={video.completion_percentage || 0} className="h-1.5" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No video data available
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Activity Report */}
        {activityData && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Learning Activity</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Flame className="w-5 h-5 text-orange-500" />
                    <p className="text-sm text-muted-foreground">Current Streak</p>
                  </div>
                  <p className="text-2xl font-bold">{activityData.summary?.current_streak || 0} days</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className="w-5 h-5 text-blue-500" />
                    <p className="text-sm text-muted-foreground">Active Days</p>
                  </div>
                  <p className="text-2xl font-bold">{activityData.summary?.active_days || 0} days</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                    <p className="text-sm text-muted-foreground">Consistency</p>
                  </div>
                  <p className="text-2xl font-bold">{activityData.summary?.consistency_percentage?.toFixed(0) || 0}%</p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Skills Report */}
        {skillsData && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Skills Mastery</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {skillsData.strong_areas && skillsData.strong_areas.length > 0 && (
                <Card className="bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800">
                  <CardHeader>
                    <CardTitle className="text-lg text-green-700 dark:text-green-300">Strong Areas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {skillsData.strong_areas.map((area, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-gray-900 dark:text-white">{area.skill || area}</span>
                          {area.score && (
                            <Badge className="bg-green-600">{area.score}%</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
              {skillsData.weak_areas && skillsData.weak_areas.length > 0 && (
                <Card className="bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800">
                  <CardHeader>
                    <CardTitle className="text-lg text-orange-700 dark:text-orange-300">Areas for Improvement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {skillsData.weak_areas.map((area, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-gray-900 dark:text-white">{area.skill || area}</span>
                          {area.score && (
                            <Badge className="bg-orange-600">{area.score}%</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                    {skillsData.recommendations && skillsData.recommendations.length > 0 && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-sm font-medium mb-2">Recommendations:</p>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {skillsData.recommendations.map((rec, index) => (
                            <li key={index}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Achievements */}
        {dashboardData?.achievements && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Achievements & Milestones</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {dashboardData.achievements.certificates_earned > 0 && (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Award className="w-12 h-12 text-yellow-500 mx-auto mb-2" />
                    <p className="text-2xl font-bold">{dashboardData.achievements.certificates_earned}</p>
                    <p className="text-sm text-muted-foreground">Certificates Earned</p>
                  </CardContent>
                </Card>
              )}
              {dashboardData.achievements.assessments_passed_milestone && (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Target className="w-12 h-12 text-green-500 mx-auto mb-2" />
                    <p className="text-sm font-semibold">Assessment Master</p>
                    <p className="text-xs text-muted-foreground">Passed multiple assessments</p>
                  </CardContent>
                </Card>
              )}
              {dashboardData.achievements.course_completion_milestone && (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Trophy className="w-12 h-12 text-blue-500 mx-auto mb-2" />
                    <p className="text-sm font-semibold">Course Completer</p>
                    <p className="text-xs text-muted-foreground">Completed courses</p>
                  </CardContent>
                </Card>
              )}
              {dashboardData.achievements.video_watching_milestone && (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Video className="w-12 h-12 text-purple-500 mx-auto mb-2" />
                    <p className="text-sm font-semibold">Video Enthusiast</p>
                    <p className="text-xs text-muted-foreground">Watched many videos</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
