import { useState, useEffect, useCallback } from 'react';

export interface TeacherLiveClass {
  id: string;
  title: string;
  course: string;
  courseId: string;
  startTime: string;
  endTime: string;
  meetingNumber: string;
  joinUrl: string;
  startUrl: string;
  participants: number;
  maxParticipants: number;
  status: "upcoming" | "live" | "ended";
}

/**
 * Hook to fetch and manage live classes for teachers
 * Provides methods to start, end, and delete classes
 */
export function useTeacherLiveClasses(courseId?: string) {
  const [classes, setClasses] = useState<TeacherLiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchTeacherClasses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const url = courseId
        ? `${backendUrl}/teacher/live-classes?course_id=${courseId}`
        : `${backendUrl}/teacher/live-classes`;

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
      const classList = Array.isArray(data) ? data : data.classes || [];
      setClasses(classList);
    } catch (err) {
      console.error("Error fetching live classes:", err);
      setError(err instanceof Error ? err.message : "Failed to load classes");
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    fetchTeacherClasses();
  }, [courseId, fetchTeacherClasses]);

  const startClass = async (classId: string) => {
    try {
      setActionLoading(classId);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      const response = await fetch(
        `${backendUrl}/teacher/live-classes/${classId}/start`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to start class");
      }

      await fetchTeacherClasses();
      return true;
    } catch (err) {
      console.error("Error starting class:", err);
      return false;
    } finally {
      setActionLoading(null);
    }
  };

  const endClass = async (classId: string) => {
    try {
      setActionLoading(classId);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      const response = await fetch(
        `${backendUrl}/teacher/live-classes/${classId}/end`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to end class");
      }

      await fetchTeacherClasses();
      return true;
    } catch (err) {
      console.error("Error ending class:", err);
      return false;
    } finally {
      setActionLoading(null);
    }
  };

  const deleteClass = async (classId: string) => {
    try {
      setActionLoading(classId);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      const response = await fetch(
        `${backendUrl}/teacher/live-classes/${classId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to delete class");
      }

      await fetchTeacherClasses();
      return true;
    } catch (err) {
      console.error("Error deleting class:", err);
      return false;
    } finally {
      setActionLoading(null);
    }
  };

  const updateClass = async (
    classId: string,
    updateData: {
      title?: string;
      description?: string;
      start_time?: string;
      end_time?: string;
      max_participants?: number;
    }
  ) => {
    try {
      setActionLoading(classId);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      const response = await fetch(
        `${backendUrl}/teacher/live-classes/${classId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updateData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to update class");
      }

      await fetchTeacherClasses();
      return true;
    } catch (err) {
      console.error("Error updating class:", err);
      return false;
    } finally {
      setActionLoading(null);
    }
  };

  return {
    classes,
    loading,
    error,
    actionLoading,
    refreshClasses: fetchTeacherClasses,
    startClass,
    endClass,
    deleteClass,
    updateClass,
  };
}
