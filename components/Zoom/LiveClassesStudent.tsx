"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Calendar, Users, Clock, Loader2 } from "lucide-react";
import ZoomMeetingJoin from "./ZoomMeetingJoin";

interface LiveClass {
  id: string;
  title: string;
  course: string;
  course_id?: string;
  instructor: string;
  instructor_id?: string;
  startTime?: string;
  start_time?: string;
  endTime?: string;
  end_time?: string;
  meetingNumber?: string;
  meeting_number?: number | string;
  participants: number;
  status: "upcoming" | "live" | "ended";
  description?: string;
  session_id?: string;
  meeting_session_id?: string;
}

interface LiveClassesProps {
  courseId?: string;
  showOnlyEnrolledCourses?: boolean;
}

export default function LiveClasses({ courseId, showOnlyEnrolledCourses = false }: LiveClassesProps) {
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<LiveClass | null>(null);
  const [showZoomModal, setShowZoomModal] = useState(false);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<string[]>([]);

  // Helper function to normalize backend data to match LiveClass interface
  const normalizeClass = (backendClass: any): LiveClass => {
    console.log("🔄 Normalizing class:", backendClass);
    
    return {
      id: backendClass.id || backendClass._id || "",
      title: backendClass.title || "",
      course: backendClass.course || "",
      course_id: backendClass.course_id || backendClass.courseId,
      instructor: backendClass.instructor || "",
      instructor_id: backendClass.instructor_id || backendClass.instructorId,
      startTime: backendClass.start_time || backendClass.startTime,
      start_time: backendClass.start_time || backendClass.startTime,
      endTime: backendClass.end_time || backendClass.endTime,
      end_time: backendClass.end_time || backendClass.endTime,
      meetingNumber: String(backendClass.meeting_number || backendClass.meetingNumber || ""),
      meeting_number: backendClass.meeting_number || backendClass.meetingNumber,
      participants: backendClass.participants || backendClass.current_participants || 0,
      status: backendClass.status || "upcoming",
      description: backendClass.description || "",
      session_id: backendClass.session_id || backendClass.meeting_session_id || undefined,
      meeting_session_id: backendClass.meeting_session_id || backendClass.session_id || undefined,
    };
  };

  // Fetch all live classes
  const fetchLiveClasses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }

      const url = courseId
        ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/teacher/live-classes?course_id=${courseId}`
        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/teacher/live-classes/student`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch live classes");
      }

      const data = await response.json();
      console.log("📥 Backend response:", data);
      // Handle paginated response {classes: [...], total, page, limit} or direct array
      let allClasses = Array.isArray(data) 
        ? data 
        : (data.classes || data.data || []);

      // Normalize all classes
      const normalizedClasses = allClasses.map(normalizeClass);
      setClasses(normalizedClasses);
    } catch (err) {
      console.error("Error fetching live classes:", err);
      setError(err instanceof Error ? err.message : "Failed to load classes");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  // Fetch student's enrolled courses
  const fetchEnrolledCoursesAndClasses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }

      // Get student's enrolled courses
      console.log("Fetching enrolled courses...");
      const coursesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/enrollments/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!coursesResponse.ok) {
        console.warn("Failed to fetch enrolled courses, showing all classes");
        await fetchLiveClasses();
        return;
      }

      const coursesData = await coursesResponse.json();
      const courses = Array.isArray(coursesData) ? coursesData : coursesData.courses || [];
      const courseIds = courses.map((c: any) => c.id || c._id).filter(Boolean);
      setEnrolledCourseIds(courseIds);

      console.log("Enrolled course IDs:", courseIds);

      // Fetch all live classes
      const allClassesResponse = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/teacher/live-classes/student`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!allClassesResponse.ok) {
        throw new Error("Failed to fetch live classes");
      }

      const allClassesData = await allClassesResponse.json();
      console.log("📥 Backend response:", allClassesData);
      // Handle paginated response {classes: [...], total, page, limit} or direct array
      let allClasses = Array.isArray(allClassesData) 
        ? allClassesData 
        : (allClassesData.classes || allClassesData.data || []);

      // Normalize all classes
      const normalizedClasses = allClasses.map(normalizeClass);

      // Filter classes by enrolled courses
      const filteredClasses = normalizedClasses.filter((liveClass: LiveClass) => {
        const courseId = liveClass.course_id;
        return courseIds.includes(courseId);
      });

      console.log(`✅ Found ${filteredClasses.length} classes for enrolled courses`);
      setClasses(filteredClasses);
    } catch (err) {
      console.error("Error fetching enrolled courses and classes:", err);
      setError(err instanceof Error ? err.message : "Failed to load classes");
    } finally {
      setLoading(false);
    }
  }, [fetchLiveClasses]);

  useEffect(() => {
    if (showOnlyEnrolledCourses) {
      fetchEnrolledCoursesAndClasses();
    } else {
      fetchLiveClasses();
    }
  }, [courseId, showOnlyEnrolledCourses, fetchEnrolledCoursesAndClasses, fetchLiveClasses]);

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "live":
        return "bg-red-100 text-red-800";
      case "upcoming":
        return "bg-blue-100 text-blue-800";
      case "ended":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string): string => {
    switch (status) {
      case "live":
        return "🔴 LIVE NOW";
      case "upcoming":
        return "📅 Upcoming";
      case "ended":
        return "✓ Ended";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-muted-foreground">Loading live classes...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-6 text-center">
          <p className="text-red-600">{error}</p>
          <Button onClick={fetchLiveClasses} variant="outline" className="mt-4">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (showZoomModal && selectedClass) {
    const meetingNum = selectedClass.meetingNumber || String(selectedClass.meeting_number || "");
    
    if (!meetingNum) {
      return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-6">
            <p className="text-red-600">❌ Error: Meeting number is missing from class data</p>
            <button
              onClick={() => {
                setShowZoomModal(false);
                setSelectedClass(null);
              }}
              className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
            >
              Close
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="w-full max-w-4xl bg-white rounded-lg shadow-xl max-h-[90vh] overflow-auto">
          <ZoomMeetingJoin
            meetingNumber={meetingNum}
            meetingTitle={selectedClass.title}
            meetingId={selectedClass.id}
            meetingSessionId={selectedClass.session_id || selectedClass.meeting_session_id || null}
            onClose={() => {
              setShowZoomModal(false);
              setSelectedClass(null);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Live Classes</h2>
          <p className="text-muted-foreground">Join live sessions with your instructors</p>
        </div>
        <Button onClick={fetchLiveClasses} variant="outline">
          Refresh
        </Button>
      </div>

      {classes.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Video className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-muted-foreground">No live classes available</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((liveClass) => (
            <Card key={liveClass.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="line-clamp-2">{liveClass.title}</CardTitle>
                    <CardDescription>{liveClass.course}</CardDescription>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(liveClass.status)}`}>
                    {getStatusLabel(liveClass.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>Instructor: {liveClass.instructor}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(liveClass.startTime || liveClass.start_time).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>
                      {new Date(liveClass.startTime || liveClass.start_time).toLocaleTimeString()} -{" "}
                      {new Date(liveClass.endTime || liveClass.end_time).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>{liveClass.participants} participants</span>
                  </div>
                </div>

                {liveClass.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{liveClass.description}</p>
                )}

                <Button
                  onClick={() => {
                    setSelectedClass(liveClass);
                    setShowZoomModal(true);
                  }}
                  className="w-full"
                  disabled={liveClass.status === "ended"}
                >
                  <Video className="w-4 h-4 mr-2" />
                  {liveClass.status === "live" ? "Join Now" : "Ready to Join"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
