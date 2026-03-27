/**
 * Meeting Attendance Tracking Utility
 * 
 * Tracks student attendance in live Zoom meetings:
 * - Records when students join meetings
 * - Records when they leave
 * - Calculates attendance duration
 * - Sends data to backend for storage
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export interface MeetingAttendance {
  meeting_id: string;
  meeting_session_id?: string;
  student_id: string;
  student_email: string;
  student_name: string;
  join_time: string; // ISO 8601 format
  leave_time?: string; // ISO 8601 format
  duration_minutes?: number;
  status: "joined" | "left" | "completed";
}

/**
 * Track when a student joins a meeting
 */
export const trackMeetingJoin = async (
  meetingId: string,
  meetingSessionId: string | null,
  studentId: string,
  studentEmail: string,
  studentName: string
): Promise<MeetingAttendance | null> => {
  try {
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) {
      console.warn("⚠️ No auth token found, skipping attendance tracking");
      return null;
    }

    const attendanceData: Partial<MeetingAttendance> = {
      meeting_id: meetingId,
      meeting_session_id: meetingSessionId || undefined,
      student_id: studentId,
      student_email: studentEmail,
      student_name: studentName,
      join_time: new Date().toISOString(),
      status: "joined",
    };

    console.log("📊 Tracking meeting join:", attendanceData);

    const response = await fetch(`${API_BASE_URL}/zoom/meeting-attendance/join`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(attendanceData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("❌ Failed to track meeting join:", errorData);
      // Don't throw error - tracking failure shouldn't block meeting join
      return null;
    }

    const result = await response.json();
    console.log("✅ Meeting join tracked successfully:", result);
    return result.attendance || result;
  } catch (error) {
    console.error("❌ Error tracking meeting join:", error);
    // Don't throw error - tracking failure shouldn't block meeting join
    return null;
  }
};

/**
 * Track when a student leaves a meeting
 */
export const trackMeetingLeave = async (
  meetingId: string,
  meetingSessionId: string | null,
  studentId: string,
  studentEmail: string,
  joinTime?: string
): Promise<MeetingAttendance | null> => {
  try {
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) {
      console.warn("⚠️ No auth token found, skipping attendance tracking");
      return null;
    }

    const leaveTime = new Date().toISOString();
    let durationMinutes: number | undefined;

    if (joinTime) {
      const join = new Date(joinTime);
      const leave = new Date(leaveTime);
      durationMinutes = Math.round((leave.getTime() - join.getTime()) / (1000 * 60));
    }

    const attendanceData: Partial<MeetingAttendance> = {
      meeting_id: meetingId,
      meeting_session_id: meetingSessionId || undefined,
      student_id: studentId,
      student_email: studentEmail,
      leave_time: leaveTime,
      duration_minutes: durationMinutes,
      status: "left",
    };

    console.log("📊 Tracking meeting leave:", attendanceData);

    const response = await fetch(`${API_BASE_URL}/zoom/meeting-attendance/leave`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(attendanceData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("❌ Failed to track meeting leave:", errorData);
      return null;
    }

    const result = await response.json();
    console.log("✅ Meeting leave tracked successfully:", result);
    return result.attendance || result;
  } catch (error) {
    console.error("❌ Error tracking meeting leave:", error);
    return null;
  }
};

/**
 * Get student's attendance for a specific meeting
 */
export const getStudentAttendance = async (
  meetingId: string,
  studentId: string
): Promise<MeetingAttendance | null> => {
  try {
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) {
      return null;
    }

    const response = await fetch(
      `${API_BASE_URL}/zoom/meeting-attendance/${meetingId}/student/${studentId}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    return result.attendance || result;
  } catch (error) {
    console.error("❌ Error fetching attendance:", error);
    return null;
  }
};

/**
 * Get all attendance records for a meeting (teacher view)
 */
export const getMeetingAttendance = async (
  meetingId: string
): Promise<MeetingAttendance[]> => {
  try {
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) {
      return [];
    }

    const response = await fetch(
      `${API_BASE_URL}/zoom/meeting-attendance/${meetingId}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      return [];
    }

    const result = await response.json();
    return result.attendance || result.attendances || [];
  } catch (error) {
    console.error("❌ Error fetching meeting attendance:", error);
    return [];
  }
};

/**
 * Get student's attendance history
 */
export const getStudentAttendanceHistory = async (
  studentId: string,
  limit: number = 50
): Promise<MeetingAttendance[]> => {
  try {
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) {
      return [];
    }

    const response = await fetch(
      `${API_BASE_URL}/zoom/meeting-attendance/student/${studentId}?limit=${limit}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      return [];
    }

    const result = await response.json();
    return result.attendance || result.attendances || [];
  } catch (error) {
    console.error("❌ Error fetching attendance history:", error);
    return [];
  }
};

