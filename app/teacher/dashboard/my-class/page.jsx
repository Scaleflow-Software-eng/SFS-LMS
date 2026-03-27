"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useParams } from "next/navigation";
import {
  Users,
  Calendar,
  Clock,
  BookOpen,
  Award,
  TrendingUp,
  MessageCircle,
  Video,
  FileText,
  CheckCircle,
  AlertCircle,
  PlayCircle,
  Loader2,
  RefreshCw,
  CalendarDays,
} from "lucide-react";
import { format, parseISO, isPast, isFuture, addMinutes } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export default function MyClassPage() {
  const searchParams = useSearchParams();
  const params = useParams();
  // Get classId from URL params (dynamic route) or search params (query string)
  const classId = params?.classId || searchParams?.get('classId') || searchParams?.get('id');
  
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [classData, setClassData] = useState(null);
  const [students, setStudents] = useState([]);
  const [upcomingLessons, setUpcomingLessons] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [classStats, setClassStats] = useState(null);
  const [creatingMeeting, setCreatingMeeting] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const [error, setError] = useState(null);
  const [studentsError, setStudentsError] = useState(null);
  const [lessonsError, setLessonsError] = useState(null);
  const [activitiesError, setActivitiesError] = useState(null);
  const [statsError, setStatsError] = useState(null);
  const [liveMeetings, setLiveMeetings] = useState([]);
  const [loadingMeetings, setLoadingMeetings] = useState(false);
  const [meetingsError, setMeetingsError] = useState(null);

  const showToast = (title, description, variant = "default") => {
    setToastMessage({ title, description, variant });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchClassData = async () => {
    try {
      setLoading(true);
      setError(null);
      setStudentsError(null);
      setLessonsError(null);
      setActivitiesError(null);
      setStatsError(null);
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        setError("No access token found. Please login again.");
        setLoading(false);
        return;
      }

      // Fetch all data in parallel
      const [classRes, studentsRes, lessonsRes, activitiesRes, statsRes] = await Promise.allSettled([
        fetch(`${BACKEND_URL}/api/classes/${classId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }),
        fetch(`${BACKEND_URL}/api/classes/${classId}/students`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }),
        fetch(`${BACKEND_URL}/api/classes/${classId}/lessons`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }),
        fetch(`${BACKEND_URL}/api/classes/${classId}/activities`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }),
        fetch(`${BACKEND_URL}/api/classes/${classId}/stats`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }),
      ]);

      // Handle class data
      if (classRes.status === 'fulfilled' && classRes.value.ok) {
        const classData = await classRes.value.json();
        setClassData(classData);
      } else {
        const errorMsg = classRes.status === 'fulfilled' 
          ? `Failed to fetch class data: ${classRes.value.status} ${classRes.value.statusText}`
          : classRes.reason?.message || "Failed to fetch class data";
        setError(errorMsg);
        setClassData(null);
      }

      // Handle students data
      if (studentsRes.status === 'fulfilled' && studentsRes.value.ok) {
        const studentsData = await studentsRes.value.json();
        setStudents(Array.isArray(studentsData) ? studentsData : (studentsData.students || studentsData.data || []));
      } else {
        setStudentsError("Failed to load students");
        setStudents([]);
      }

      // Handle lessons data
      if (lessonsRes.status === 'fulfilled' && lessonsRes.value.ok) {
        const lessonsData = await lessonsRes.value.json();
        setUpcomingLessons(Array.isArray(lessonsData) ? lessonsData : (lessonsData.lessons || lessonsData.data || []));
      } else {
        setLessonsError("Failed to load lessons");
        setUpcomingLessons([]);
      }

      // Handle activities data
      if (activitiesRes.status === 'fulfilled' && activitiesRes.value.ok) {
        const activitiesData = await activitiesRes.value.json();
        setRecentActivities(Array.isArray(activitiesData) ? activitiesData : (activitiesData.activities || activitiesData.data || []));
      } else {
        setActivitiesError("Failed to load activities");
        setRecentActivities([]);
      }

      // Handle stats data
      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        const statsData = await statsRes.value.json();
        setClassStats(statsData);
      } else {
        setStatsError("Failed to load statistics");
        setClassStats(null);
      }
    } catch (error) {
      console.error("Error fetching class data:", error);
      setError(error.message || "Failed to load class data. Please try again.");
      showToast("Error", "Failed to load class data. Please try again.", "destructive");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (classId) {
      fetchClassData();
      fetchLiveMeetings();
    } else {
      setError("Class ID is required");
      setLoading(false);
    }
  }, [classId]);

  const fetchLiveMeetings = async () => {
    try {
      setLoadingMeetings(true);
      setMeetingsError(null);

      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        setMeetingsError("No access token found");
        return;
      }

      const response = await fetch(`${BACKEND_URL}/zoom/teacher/meetings`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setLiveMeetings([]);
          return;
        }
        throw new Error(`Failed to fetch meetings: ${response.status}`);
      }

      const data = await response.json();
      const meetingsList = Array.isArray(data.meetings) ? data.meetings : [];
      
      // Filter meetings by course_id if classId matches a course
      // Also check if meeting has course_id field that matches
      const filteredMeetings = meetingsList.filter((meeting) => {
        // If classId is a course_id, filter by it
        // Otherwise show all meetings for now
        return meeting.course_id === classId || !meeting.course_id;
      });

      setLiveMeetings(filteredMeetings);
    } catch (err) {
      console.error("Error fetching live meetings:", err);
      setMeetingsError(err?.message || "Failed to load meetings");
      setLiveMeetings([]);
    } finally {
      setLoadingMeetings(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchClassData(), fetchLiveMeetings()]);
    setRefreshing(false);
    showToast("Refreshed", "Class data has been updated.");
  };

  const createZoomMeeting = async (lessonId = null) => {
    try {
      setCreatingMeeting(true);
      
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        showToast("Error", "No access token found. Please login again.", "destructive");
        return;
      }

      // Get course_id from classData or use classId
      const courseId = classData?.course_id || classId;
      
      // Calculate start time (30 minutes from now)
      const startDate = new Date();
      startDate.setMinutes(startDate.getMinutes() + 30);
      const startTime = startDate.toISOString();

      const requestBody = {
        topic: classData?.name || "Class Session",
        type: 2, // Scheduled meeting
        start_time: startTime,
        duration: 90,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        agenda: lessonId ? `Lesson: ${upcomingLessons.find(l => l.id === lessonId)?.title || 'Lesson'}` : `Class: ${classData?.name || 'Session'}`,
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: true,
          mute_upon_entry: false,
          waiting_room: false,
          auto_recording: "none",
        },
        course_id: courseId || undefined,
      };

      const response = await fetch(`${BACKEND_URL}/api/v1/zoom/teacher/meetings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to create Zoom meeting");
      }

      const meetingData = await response.json();
      
      showToast("Meeting Created", "Zoom meeting has been created successfully.");

      // Open Zoom meeting in new tab if start_url is available
      if (meetingData.start_url) {
        window.open(meetingData.start_url, "_blank");
      } else if (meetingData.join_url) {
        window.open(meetingData.join_url, "_blank");
      }
      
      // Refresh meetings and lessons
      await fetchLiveMeetings();
      await fetchClassData();
    } catch (error) {
      console.error("Error creating Zoom meeting:", error);
      showToast("Error", error?.message || "Failed to create Zoom meeting. Please try again.", "destructive");
    } finally {
      setCreatingMeeting(false);
    }
  };

  const joinZoomMeeting = async (meetingUrl) => {
    if (!meetingUrl) {
      showToast("No Meeting Link", "This lesson doesn't have a Zoom meeting yet.", "destructive");
      return;
    }
    window.open(meetingUrl, "_blank");
  };

  const getMeetingStatus = (meeting) => {
    if (!meeting.start_time) return "Scheduled";
    const startTime = parseISO(meeting.start_time);
    const endTime = meeting.end_time ? parseISO(meeting.end_time) : addMinutes(startTime, meeting.duration || 60);
    
    if (isFuture(startTime)) {
      return "Upcoming";
    } else if (!isPast(endTime)) {
      return "Live Now";
    } else {
      return "Completed";
    }
  };

  const formatMeetingTime = (startTime, duration) => {
    if (!startTime) return { date: "", time: "", fullRange: "" };
    const start = parseISO(startTime);
    const end = addMinutes(start, duration || 60);
    return {
      date: format(start, "MMM d, yyyy"),
      time: format(start, "h:mm a"),
      endTime: format(end, "h:mm a"),
      fullRange: `${format(start, "h:mm a")} - ${format(end, "h:mm a")}`
    };
  };

  // Categorize meetings
  const upcomingMeetings = liveMeetings.filter((meeting) => {
    if (!meeting.start_time) return false;
    const startTime = parseISO(meeting.start_time);
    return isFuture(startTime);
  }).sort((a, b) => {
    return parseISO(a.start_time).getTime() - parseISO(b.start_time).getTime();
  });

  const liveNowMeetings = liveMeetings.filter((meeting) => {
    if (!meeting.start_time) return false;
    const startTime = parseISO(meeting.start_time);
    const endTime = meeting.end_time ? parseISO(meeting.end_time) : addMinutes(startTime, meeting.duration || 60);
    return !isFuture(startTime) && !isPast(endTime);
  });

  const pastMeetings = liveMeetings.filter((meeting) => {
    if (!meeting.start_time) return false;
    const startTime = parseISO(meeting.start_time);
    const endTime = meeting.end_time ? parseISO(meeting.end_time) : addMinutes(startTime, meeting.duration || 60);
    return isPast(endTime);
  }).sort((a, b) => {
    return parseISO(b.start_time).getTime() - parseISO(a.start_time).getTime();
  });

  const sendMessage = async (studentId = null) => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        showToast("Error", "No access token found. Please login again.", "destructive");
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/messages/send`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          classId,
          studentId,
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");
      
      showToast("Message Sent", studentId ? "Message sent to student." : "Announcement sent to all students.");
    } catch (error) {
      console.error("Error sending message:", error);
      showToast("Error", "Failed to send message. Please try again.", "destructive");
    }
  };

  // Show toast for errors but still render UI
  useEffect(() => {
    if (error && !loading) {
      showToast("Error", error, "destructive");
    }
    if (!classData && !loading && !error) {
      showToast("Info", "Class data is not available. Some features may be limited.", "default");
    }
  }, [error, loading, classData]);

  // Calculate progress with fallbacks
  const progressPercentage = classData?.enrolledStudents && classData?.maxStudents
    ? Math.round((classData.enrolledStudents / classData.maxStudents) * 100) 
    : 0;

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          toastMessage.variant === 'destructive' ? 'bg-red-500' : 'bg-green-500'
        } text-white animate-fade-in`}>
          <p className="font-semibold">{toastMessage.title}</p>
          <p className="text-sm">{toastMessage.description}</p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-lg shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl font-bold text-gray-900">
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Loading...
                </span>
              ) : classData?.name || "Class Name Not Available"}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              disabled={refreshing || loading}
              className="h-8 w-8"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
          <p className="text-gray-600 mt-1">
            {classData?.subject || "Subject"} • {classData?.level || "Level"}
            {!classData && <span className="text-red-500 text-xs ml-2">(Data not loaded)</span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            className="bg-purple-600 hover:bg-purple-700 gap-2"
            onClick={() => createZoomMeeting()}
            disabled={creatingMeeting || !classData}
          >
            {creatingMeeting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Video className="w-4 h-4" />
            )}
            Start Class
          </Button>
          <Button 
            variant="outline" 
            className="gap-2"
            onClick={() => sendMessage()}
            disabled={!classData}
          >
            <MessageCircle className="w-4 h-4" />
            Message
          </Button>
        </div>
      </div>

      {/* Class Overview Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enrolled Students</CardTitle>
            <Users className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classData?.enrolledStudents ?? "N/A"}/{classData?.maxStudents ?? "N/A"}
            </div>
            <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-purple-600 transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {progressPercentage}% capacity
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Class</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classData?.nextClass ? new Date(classData.nextClass).toLocaleDateString('en-US', { weekday: 'short' }) : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">
              {classData?.nextClass ? new Date(classData.nextClass).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'No upcoming class'}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classData?.progress ?? "N/A"}{classData?.progress !== undefined && classData?.progress !== null ? '%' : ''}</div>
            <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-600 transition-all duration-500"
                style={{ width: `${classData?.progress || 0}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Course completion
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Performance</CardTitle>
            <Award className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classStats?.averagePerformance || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Student average
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tab Navigation */}
          <div className="flex space-x-1 bg-white p-1 rounded-lg shadow-sm">
            {[
              { id: "overview", label: "Overview", icon: BookOpen },
              { id: "students", label: "Students", icon: Users },
              { id: "lessons", label: "Lessons", icon: Calendar },
              { id: "materials", label: "Materials", icon: FileText },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 flex-1 px-3 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === tab.id
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-6">
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Class Overview</h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2 p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
                        <p className="text-sm text-gray-600">Class Name</p>
                        <p className="font-medium">{classData?.name || "Not Available"}</p>
                      </div>
                      <div className="space-y-2 p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
                        <p className="text-sm text-gray-600">Subject & Level</p>
                        <p className="font-medium">{classData?.subject || "N/A"} - {classData?.level || "N/A"}</p>
                      </div>
                      <div className="space-y-2 p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
                        <p className="text-sm text-gray-600">Schedule</p>
                        <p className="font-medium">{classData?.schedule || 'Not scheduled'}</p>
                      </div>
                      <div className="space-y-2 p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg">
                        <p className="text-sm text-gray-600">Duration</p>
                        <p className="font-medium">{classData?.duration || 90} minutes per session</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">Recent Activities</h4>
                    {activitiesError ? (
                      <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-red-800">Error loading activities</p>
                            <p className="text-xs text-red-600 mt-1">{activitiesError}</p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={fetchClassData}
                              className="mt-2 border-red-300 text-red-800 hover:bg-red-100"
                            >
                              <RefreshCw className="w-4 h-4 mr-2" />
                              Try Again
                            </Button>
                          </div>
                        </div>
                      </div>
                    ) : recentActivities.length > 0 ? (
                      <div className="space-y-3">
                        {recentActivities.map((activity, idx) => (
                          <div key={activity.id || idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className={`w-2 h-2 rounded-full ${
                              activity.type === 'assignment' ? 'bg-green-500' :
                              activity.type === 'session' ? 'bg-blue-500' : 'bg-purple-500'
                            }`} />
                            <div className="flex-1">
                              <p className="text-sm">
                                <span className="font-medium">{activity.studentName || 'Student'}</span> {activity.action || 'performed an action'}{" "}
                                <span className="font-medium">{activity.item || 'an item'}</span>
                              </p>
                              <p className="text-xs text-gray-500">{activity.time || 'Recently'}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 bg-gray-50 rounded-lg border border-gray-200 text-center">
                        <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-600 mb-1">No recent activities</p>
                        <p className="text-xs text-gray-500">Activity will appear here as students interact with the class</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "students" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Enrolled Students ({students.length})</h3>
                  {studentsError ? (
                    <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-800">Error loading students</p>
                          <p className="text-xs text-red-600 mt-1">{studentsError}</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={fetchClassData}
                            className="mt-2 border-red-300 text-red-800 hover:bg-red-100"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Try Again
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : students.length > 0 ? (
                    <div className="space-y-3">
                      {students.map((student, idx) => (
                        <div key={student.id || idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all hover:border-purple-300">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-white">
                                {(student.name || student.first_name || 'S').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{student.name || student.first_name || 'Student'}</p>
                              <p className="text-sm text-gray-500">Last seen: {student.lastSeen || student.last_seen || 'Never'}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-sm font-medium">{student.progress || student.progress_percentage || 0}%</p>
                              <p className="text-xs text-gray-500">Progress</p>
                            </div>
                            <Badge variant={student.status === 'active' ? 'default' : 'secondary'} className="">
                              {student.status || 'inactive'}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => sendMessage(student.id)}
                            >
                              <MessageCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 bg-gray-50 rounded-lg border border-gray-200 text-center">
                      <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-600 mb-1">No students enrolled yet</p>
                      <p className="text-xs text-gray-500">Students will appear here once they enroll in this class</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "lessons" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Live Sessions & Lessons</h3>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={fetchLiveMeetings}
                      disabled={loadingMeetings}
                    >
                      {loadingMeetings ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-2" />
                      )}
                      Refresh
                    </Button>
                  </div>

                  {/* Live Meetings Section */}
                  {meetingsError && (
                    <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-800">Error loading meetings</p>
                          <p className="text-xs text-red-600 mt-1">{meetingsError}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Live Now Meetings */}
                  {liveNowMeetings.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-green-700 flex items-center gap-2">
                        <Video className="w-4 h-4" />
                        Live Now ({liveNowMeetings.length})
                      </h4>
                      {liveNowMeetings.map((meeting) => {
                        const timeInfo = formatMeetingTime(meeting.start_time, meeting.duration);
                        return (
                          <div key={meeting.id || meeting.meeting_id} className="flex items-center justify-between p-4 border-2 border-green-200 bg-green-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
                                <Video className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <p className="font-medium">{meeting.topic || meeting.title || 'Live Session'}</p>
                                <p className="text-sm text-gray-500">{timeInfo.fullRange}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className="bg-green-600 text-white">Live</Badge>
                              {meeting.start_url && (
                                <Button
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                  onClick={() => window.open(meeting.start_url, "_blank")}
                                >
                                  <Video className="w-4 h-4 mr-2" />
                                  Start
                                </Button>
                              )}
                              {meeting.join_url && !meeting.start_url && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.open(meeting.join_url, "_blank")}
                                >
                                  Join
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Upcoming Meetings */}
                  {upcomingMeetings.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-blue-700 flex items-center gap-2">
                        <CalendarDays className="w-4 h-4" />
                        Upcoming Sessions ({upcomingMeetings.length})
                      </h4>
                      {upcomingMeetings.map((meeting) => {
                        const timeInfo = formatMeetingTime(meeting.start_time, meeting.duration);
                        const status = getMeetingStatus(meeting);
                        return (
                          <div key={meeting.id || meeting.meeting_id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all hover:border-blue-300">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="font-medium">{meeting.topic || meeting.title || 'Scheduled Session'}</p>
                                <p className="text-sm text-gray-500">{timeInfo.date} • {timeInfo.fullRange}</p>
                                {meeting.agenda && (
                                  <p className="text-xs text-gray-400 mt-1">{meeting.agenda}</p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="bg-blue-50 text-blue-600">
                                {status}
                              </Badge>
                              {meeting.start_url && (
                                <Button
                                  size="sm"
                                  className="bg-blue-600 hover:bg-blue-700"
                                  onClick={() => window.open(meeting.start_url, "_blank")}
                                >
                                  <Video className="w-4 h-4 mr-2" />
                                  Start
                                </Button>
                              )}
                              {meeting.join_url && !meeting.start_url && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.open(meeting.join_url, "_blank")}
                                >
                                  Join
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Past Meetings */}
                  {pastMeetings.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Past Sessions ({pastMeetings.length})
                      </h4>
                      {pastMeetings.slice(0, 5).map((meeting) => {
                        const timeInfo = formatMeetingTime(meeting.start_time, meeting.duration);
                        return (
                          <div key={meeting.id || meeting.meeting_id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg bg-gray-50">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                                <Clock className="w-5 h-5 text-gray-600" />
                              </div>
                              <div>
                                <p className="font-medium">{meeting.topic || meeting.title || 'Past Session'}</p>
                                <p className="text-sm text-gray-500">{timeInfo.date} • {timeInfo.fullRange}</p>
                              </div>
                            </div>
                            <Badge variant="outline" className="bg-gray-100">
                              Completed
                            </Badge>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <h3 className="text-lg font-semibold mt-6">Upcoming Lessons</h3>
                  {lessonsError ? (
                    <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-800">Error loading lessons</p>
                          <p className="text-xs text-red-600 mt-1">{lessonsError}</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={fetchClassData}
                            className="mt-2 border-red-300 text-red-800 hover:bg-red-100"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Try Again
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : upcomingLessons.length > 0 ? (
                    <div className="space-y-3">
                      {upcomingLessons.map((lesson, idx) => (
                        <div key={lesson.id || idx} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all hover:border-blue-300">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              lesson.status === 'upcoming' ? 'bg-green-100' : 'bg-blue-100'
                            }`}>
                              {lesson.status === 'upcoming' ? (
                                <PlayCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <Calendar className="w-5 h-5 text-blue-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium">{lesson.title || lesson.name || 'Untitled Lesson'}</p>
                              <p className="text-sm text-gray-500">{lesson.type || 'Lesson'} • {lesson.duration || 60} min</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-right mr-2">
                              <p className="font-medium text-sm">
                                {lesson.date ? new Date(lesson.date).toLocaleDateString('en-US', { 
                                  month: 'short', 
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                }) : 'TBD'}
                              </p>
                            </div>
                            {lesson.zoomMeetingUrl || lesson.zoom_meeting_url ? (
                              <Button 
                                size="sm" 
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() => joinZoomMeeting(lesson.zoomMeetingUrl || lesson.zoom_meeting_url)}
                              >
                                <Video className="w-4 h-4 mr-2" />
                                Join
                              </Button>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => createZoomMeeting(lesson.id)}
                                disabled={creatingMeeting}
                              >
                                {creatingMeeting ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Video className="w-4 h-4 mr-2" />
                                    Create
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 bg-gray-50 rounded-lg border border-gray-200 text-center">
                      <Calendar className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-600 mb-1">No upcoming lessons scheduled</p>
                      <p className="text-xs text-gray-500">Schedule lessons to appear here</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "materials" && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Course Materials</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {[
                      { title: "Lesson Slides", desc: "Presentation materials", icon: FileText, color: "blue" },
                      { title: "Practice Exercises", desc: "Homework materials", icon: CheckCircle, color: "green" },
                      { title: "Video Recordings", desc: "Recorded sessions", icon: Video, color: "purple" },
                      { title: "Additional Resources", desc: "Supplementary materials", icon: BookOpen, color: "orange" }
                    ].map((material, idx) => (
                      <Card key={idx} className="cursor-pointer hover:shadow-lg transition-all hover:scale-105">
                        <CardHeader>
                          <div className={`w-12 h-12 rounded-lg bg-${material.color}-100 flex items-center justify-center mb-2`}>
                            <material.icon className={`w-6 h-6 text-${material.color}-600`} />
                          </div>
                          <CardTitle className="text-base">{material.title}</CardTitle>
                          <CardDescription>{material.desc}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <Button className="w-full" variant="outline">
                            View Materials
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Quick Actions & Stats */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start gap-2 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300" 
                variant="outline"
                onClick={() => createZoomMeeting()}
                disabled={creatingMeeting || !classData}
              >
                {creatingMeeting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Video className="w-4 h-4" />
                )}
                Schedule Live Session
              </Button>
              <Button 
                className="w-full justify-start gap-2 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300" 
                variant="outline"
                disabled={!classData}
              >
                <FileText className="w-4 h-4" />
                Create Assignment
              </Button>
              <Button 
                className="w-full justify-start gap-2 hover:bg-green-50 hover:text-green-700 hover:border-green-300" 
                variant="outline"
                onClick={() => sendMessage()}
                disabled={!classData}
              >
                <MessageCircle className="w-4 h-4" />
                Send Announcement
              </Button>
              <Button className="w-full justify-start gap-2 hover:bg-yellow-50 hover:text-yellow-700 hover:border-yellow-300" variant="outline">
                <Award className="w-4 h-4" />
                Grade Submissions
              </Button>
            </CardContent>
          </Card>

          {/* Class Statistics */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Class Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {statsError ? (
                <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-800">Error loading statistics</p>
                      <p className="text-xs text-red-600 mt-1">{statsError}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchClassData}
                        className="mt-2 border-red-300 text-red-800 hover:bg-red-100"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Try Again
                      </Button>
                    </div>
                  </div>
                </div>
              ) : classStats ? (
                <>
                  <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded transition-colors">
                    <span className="text-sm text-gray-600">Attendance Rate</span>
                    <span className="font-medium">{classStats.attendanceRate || classStats.attendance_rate || 0}%</span>
                  </div>
                  <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded transition-colors">
                    <span className="text-sm text-gray-600">Assignment Completion</span>
                    <span className="font-medium">{classStats.assignmentCompletion || classStats.assignment_completion || 0}%</span>
                  </div>
                  <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded transition-colors">
                    <span className="text-sm text-gray-600">Average Quiz Score</span>
                    <span className="font-medium">{classStats.averageQuizScore || classStats.average_quiz_score || 0}%</span>
                  </div>
                  <div className="flex justify-between items-center p-2 hover:bg-gray-50 rounded transition-colors">
                    <span className="text-sm text-gray-600">Student Satisfaction</span>
                    <span className="font-medium">{classStats.studentSatisfaction || classStats.student_satisfaction || 0}/5</span>
                  </div>
                </>
              ) : (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
                  <TrendingUp className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-600 mb-1">No statistics available</p>
                  <p className="text-xs text-gray-500">Statistics will appear as students interact with the class</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>Upcoming Deadlines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {classData?.deadlines && classData.deadlines.length > 0 ? (
                classData.deadlines.map((deadline, idx) => (
                  <div key={idx} className={`flex items-center gap-3 p-3 rounded-lg transition-all hover:scale-105 ${
                    deadline.priority === 'high' ? 'bg-red-50 hover:bg-red-100' : 
                    deadline.priority === 'medium' ? 'bg-yellow-50 hover:bg-yellow-100' : 'bg-blue-50 hover:bg-blue-100'
                  }`}>
                    {deadline.priority === 'high' ? (
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    ) : (
                      <Clock className="w-5 h-5 text-blue-600" />
                    )}
                    <div>
                      <p className="text-sm font-medium">{deadline.title}</p>
                      <p className="text-xs text-gray-500">{deadline.dueDate}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 text-center">
                  <Clock className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-600 mb-1">No upcoming deadlines</p>
                  <p className="text-xs text-gray-500">Deadlines will appear here when scheduled</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}