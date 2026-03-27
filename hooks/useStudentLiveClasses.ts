import { useState, useEffect } from 'react';

export interface StudentLiveClass {
  id: string;
  title: string;
  course: string;
  courseId: string;
  instructor: string;
  startTime: string;
  endTime: string;
  meetingNumber: string;
  joinUrl: string;
  participants: number;
  status: "upcoming" | "live" | "ended";
}

/**
 * Hook to fetch live classes for students (filtered by enrolled courses)
 */
export function useStudentLiveClasses() {
  const [classes, setClasses] = useState<StudentLiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStudentClasses();
  }, []);

  const fetchStudentClasses = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      // Get student's enrolled courses
      const coursesResponse = await fetch(`${backendUrl}/student/my-courses`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!coursesResponse.ok) {
        throw new Error("Failed to fetch enrolled courses");
      }

      const coursesData = await coursesResponse.json();
      const courses = Array.isArray(coursesData) ? coursesData : coursesData.courses || [];
      const courseIds = courses.map((c: any) => c.id || c._id).filter(Boolean);

      // Fetch all live classes
      const classesResponse = await fetch(`${backendUrl}/teacher/live-classes`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!classesResponse.ok) {
        throw new Error("Failed to fetch live classes");
      }

      const allClassesData = await classesResponse.json();
      let allClasses = Array.isArray(allClassesData) ? allClassesData : allClassesData.classes || [];

      // Filter to enrolled courses only
      const studentClasses = allClasses.filter((liveClass: any) => {
        const classId = liveClass.course_id || liveClass.courseId;
        return courseIds.includes(classId);
      });

      setClasses(studentClasses);
    } catch (err) {
      console.error("Error fetching student classes:", err);
      setError(err instanceof Error ? err.message : "Failed to load classes");
    } finally {
      setLoading(false);
    }
  };

  return {
    classes,
    loading,
    error,
    refreshClasses: fetchStudentClasses,
  };
}
