"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Calendar, Clock, Loader2, Repeat, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

interface ScheduleMeetingProps {
  editingMeetingId?: string;
  onSuccess?: () => void;
}

interface MeetingFormData {
  topic: string;
  agenda: string;
  start_date: string;
  start_time: string;
  timezone: string;
  duration: number;
  course_id: string;
  is_recurring: boolean;
  recurrence_type: "daily" | "weekly" | "monthly" | "";
  repeat_interval: number;
  end_type: "date" | "count";
  end_date: string;
  end_times: number;
  weekly_days: number[];
  selected_dates: string[];
}

interface Course {
  id: string;
  title: string;
}

const ScheduleMeeting: React.FC<ScheduleMeetingProps> = ({
  editingMeetingId,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const [formData, setFormData] = useState<MeetingFormData>({
    topic: "",
    agenda: "",
    start_date: "",
    start_time: "",
    timezone: "Asia/Kolkata",
    duration: 60,
    course_id: "",
    is_recurring: false,
    recurrence_type: "",
    repeat_interval: 1,
    end_type: "date",
    end_date: "",
    end_times: 10,
    weekly_days: [],
    selected_dates: [],
  });

  const [calendarMonth, setCalendarMonth] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  // Fetch courses for dropdown
  const fetchCourses = useCallback(async () => {
    try {
      setLoadingCourses(true);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        return;
      }

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const response = await fetch(`${backendUrl}/teacher/my-courses`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        const coursesArray = Array.isArray(data) ? data : (data.courses || []);
        setCourses(coursesArray.map((course: any) => ({
          id: course.id,
          title: course.title || course.name || "Untitled Course",
        })));
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  const fetchMeetingData = useCallback(async () => {
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        setError("No authentication token found");
        return;
      }

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const response = await fetch(
        `${backendUrl}/zoom/teacher/meetings/${editingMeetingId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const meeting = data.meeting || data;

        const startDate = new Date(meeting.start_time);
        const dateStr = startDate.toISOString().split("T")[0];
        const timeStr = startDate.toISOString().split("T")[1].substring(0, 5);

        setFormData({
          topic: meeting.topic || "",
          agenda: meeting.agenda || "",
          start_date: dateStr,
          start_time: timeStr,
          timezone: meeting.timezone || "Asia/Kolkata",
          duration: meeting.duration || 60,
          course_id: meeting.course_id || "",
          is_recurring: meeting.type === 3 || meeting.type === 8 || false,
          recurrence_type: "",
          repeat_interval: 1,
          end_type: "date",
          end_date: "",
          end_times: 10,
          weekly_days: [],
          selected_dates: [],
        });
      } else {
        setError("Failed to fetch meeting data");
      }
    } catch (err) {
      console.error("Error fetching meeting:", err);
      setError("Error loading meeting data");
    }
  }, [editingMeetingId]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  useEffect(() => {
    if (editingMeetingId) {
      fetchMeetingData();
    }
  }, [editingMeetingId, fetchMeetingData]);

  // Helper to fetch user profile/email from API
  const fetchUserProfileEmail = async () => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
    if (!token) return null;
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
    try {
      const res = await fetch(`${backendUrl}/profile/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      if (!res.ok) return null;
      const json = await res.json();
      // Extract email from profile structure
      const email = json.profile?.email || null;
      if (email) {
        localStorage.setItem("email", email);
      }
      return email;
    } catch (e) {
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let currentEmail: string | null = null;
    let triedFallback = false;

    try {
      // Validate course is selected
      if (!formData.course_id || formData.course_id.trim() === "") {
        setLoading(false);
        setError(
          courses.length === 0
            ? "No courses available. Please create or assign a course first."
            : "Please select a course."
        );
        return;
      }

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        throw new Error("No authentication token found");
      }

      // Get email from /profile/me endpoint. If it fails, fallback to localStorage, then default admin
      currentEmail = await fetchUserProfileEmail();
      if (!currentEmail) {
        currentEmail = localStorage.getItem("email") || "admin@mylanguageguru.com";
      }

      const startDateTimeString = `${formData.start_date}T${formData.start_time}:00`;
      const startDateObj = new Date(startDateTimeString);

      if (isNaN(startDateObj.getTime())) {
        throw new Error("Invalid date or time. Please check your inputs.");
      }

      const startDateTime = startDateObj.toISOString();

      // Determine meeting type
      let meetingType = 2; // Scheduled meeting
      let recurrence: any = undefined;

      if (formData.is_recurring) {
        if (formData.selected_dates.length > 0) {
          // Multiple specific dates - create multiple meetings
          meetingType = 2;
        } else if (formData.recurrence_type) {
          // Recurring meeting with pattern
          meetingType = 8; // Recurring meeting with fixed time

          const recurrenceTypeMap: { [key: string]: number } = {
            daily: 1,
            weekly: 2,
            monthly: 3,
          };

          const endDateTime = formData.end_type === "date" && formData.end_date
            ? new Date(`${formData.end_date}T${formData.start_time}:00`).toISOString()
            : undefined;

          recurrence = {
            type: recurrenceTypeMap[formData.recurrence_type],
            repeat_interval: formData.repeat_interval,
            ...(formData.end_type === "date" && endDateTime
              ? { end_date_time: endDateTime }
              : { end_times: formData.end_times }),
            ...(formData.recurrence_type === "weekly" && formData.weekly_days.length > 0
              ? { weekly_days: formData.weekly_days.join(",") }
              : {}),
          };
        }
      }

      // This function creates a base meeting payload with a given user_email
      const getBasePayload = (user_email: string) => ({
        user_email,
        topic: formData.topic,
        agenda: formData.agenda,
        start_time: startDateTime,
        timezone: formData.timezone,
        duration: formData.duration,
        type: meetingType,
        default_password: true,
        course_id: formData.course_id || undefined,
        max_participants: 300,
        settings: {
          host_video: true,
          participant_video: true,
          join_before_host: false,
          mute_upon_entry: false,
          waiting_room: true,
          audio: "both",
          auto_recording: "cloud",
        },
      });

      const basePayload = getBasePayload(currentEmail!);
      const meetingPayload = recurrence
        ? { ...basePayload, recurrence }
        : basePayload;

      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

      // Format session dates to ISO 8601 with timezone
      const formatSessionDates = (dates: string[], meetingTime: string, timezone: string): string[] => {
        return dates.map((dateStr) => {
          const dateTimeString = `${dateStr}T${meetingTime}:00`;
          const localDate = new Date(dateTimeString);
          return formatInTimeZone(localDate, timezone, "yyyy-MM-dd'T'HH:mm:ssXXX");
        });
      };

      // MEETING CREATION (with retry for fallback admin email)
      let response, payloadWithSessions;
      let url = editingMeetingId
        ? `${backendUrl}/zoom/teacher/meetings/${editingMeetingId}`
        : `${backendUrl}/zoom/teacher/meetings`;

      // If multiple specific dates are selected, use session_dates API
      if (formData.is_recurring && formData.selected_dates.length > 0) {
        if (formData.selected_dates.length === 0) {
          throw new Error("Please select at least one session date");
        }
        const sessionDates = formatSessionDates(
          formData.selected_dates,
          formData.start_time,
          formData.timezone
        );
        payloadWithSessions = {
          ...basePayload,
          session_dates: sessionDates,
        };
        // try request, if it fails, retry with admin email if not already tried
        response = await fetch(`${backendUrl}/zoom/teacher/meetings`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payloadWithSessions),
        });
        if (!response.ok) {
          // Try again with admin email if not already used
          if (currentEmail !== "admin@mylanguageguru.com") {
            triedFallback = true;
            const adminPayloadWithSessions = {
              ...getBasePayload("admin@mylanguageguru.com"),
              session_dates: sessionDates,
            };
            response = await fetch(`${backendUrl}/zoom/teacher/meetings`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify(adminPayloadWithSessions),
            });
            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(
                errorData.detail || errorData.message || "Failed to create meeting with session dates"
              );
            }
          } else {
            const errorData = await response.json();
            throw new Error(
              errorData.detail || errorData.message || "Failed to create meeting with session dates"
            );
          }
        }
        const result = await response.json();
        console.log("✅ Meeting created with sessions:", result);

      } else {
        // Normal meeting creation (PATCH or POST)
        response = await fetch(url, {
          method: editingMeetingId ? "PATCH" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(meetingPayload),
        });

        if (!response.ok) {
          // Try again with admin email if first email isn't admin
          if (currentEmail !== "admin@mylanguageguru.com") {
            triedFallback = true;
            const adminPayload = recurrence
              ? { ...getBasePayload("admin@mylanguageguru.com"), recurrence }
              : getBasePayload("admin@mylanguageguru.com");

            response = await fetch(url, {
              method: editingMeetingId ? "PATCH" : "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify(adminPayload),
            });

            if (!response.ok) {
              const errorData = await response.json();
              throw new Error(
                errorData.detail || errorData.message || `Failed to ${editingMeetingId ? "update" : "create"} meeting`
              );
            }
          } else {
            const errorData = await response.json();
            throw new Error(
              errorData.detail || errorData.message || `Failed to ${editingMeetingId ? "update" : "create"} meeting`
            );
          }
        }
      }

      if (onSuccess) {
        onSuccess();
      } else {
        window.location.href = "/teacher/dashboard/zoom_calls";
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An error occurred";
      setError(errorMessage);
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const timezones = [
    "Asia/Kolkata",
    "Asia/Bangkok",
    "Asia/Singapore",
    "Asia/Tokyo",
    "Asia/Hong_Kong",
    "Australia/Sydney",
    "Europe/London",
    "Europe/Paris",
    "Europe/Berlin",
    "America/New_York",
    "America/Los_Angeles",
    "America/Chicago",
  ];

  // Calendar helper functions
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    // Add all days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  };

  const formatDate = (date: Date) => {
    // Use local date formatting to avoid timezone issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const isDateSelected = (date: Date) => {
    const dateStr = formatDate(date);
    return formData.selected_dates.includes(dateStr);
  };

  const isDatePast = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const toggleDateSelection = (date: Date) => {
    const dateStr = formatDate(date);
    setFormData((prev) => ({
      ...prev,
      selected_dates: prev.selected_dates.includes(dateStr)
        ? prev.selected_dates.filter((d) => d !== dateStr)
        : [...prev.selected_dates, dateStr].sort(),
    }));
  };

  const navigateMonth = (direction: "prev" | "next") => {
    setCalendarMonth((prev) => {
      const newDate = new Date(prev);
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const toggleWeeklyDay = (day: number) => {
    setFormData((prev) => ({
      ...prev,
      weekly_days: prev.weekly_days.includes(day)
        ? prev.weekly_days.filter((d) => d !== day)
        : [...prev.weekly_days, day].sort(),
    }));
  };

  const weekDays = [
    { label: "Sun", value: 1 },
    { label: "Mon", value: 2 },
    { label: "Tue", value: 3 },
    { label: "Wed", value: 4 },
    { label: "Thu", value: 5 },
    { label: "Fri", value: 6 },
    { label: "Sat", value: 7 },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto p-4 md:p-6">
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-900 border-blue-200 dark:border-gray-700">
        <div className="p-6 md:p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {editingMeetingId ? "Edit Meeting" : "Schedule New Meeting"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {editingMeetingId
                ? "Update your meeting details and settings"
                : "Create a new Zoom meeting for your students"}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Meeting Details Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Meeting Details
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Meeting Topic *
                  </label>
                  <Input
                    type="text"
                    value={formData.topic}
                    onChange={(e) =>
                      setFormData({ ...formData, topic: e.target.value })
                    }
                    placeholder="E.g., Spanish Conversation Class"
                    disabled={loading}
                    required
                    className="border-gray-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Agenda
                  </label>
                  <Input
                    type="text"
                    value={formData.agenda}
                    onChange={(e) =>
                      setFormData({ ...formData, agenda: e.target.value })
                    }
                    placeholder="Brief agenda for the meeting"
                    disabled={loading}
                    className="border-gray-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Course *
                  </label>
                  <Select
                    value={formData.course_id}
                    onValueChange={(value) => {
                      setFormData({ ...formData, course_id: value });
                      if (error === "Please select a course.") setError(null);
                    }}
                    disabled={loading || loadingCourses}
                    required
                  >
                    <SelectTrigger
                      className={`border-gray-300 ${
                        error === "Please select a course."
                          ? "border-red-500 dark:border-red-500 focus-visible:ring-red-500"
                          : ""
                      }`}
                    >
                      <SelectValue placeholder={loadingCourses ? "Loading courses..." : "Select a course"} />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-800">
                      {courses.map((course) => (
                        <SelectItem key={course.id} value={course.id} className="dark:text-white">
                          {course.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {error === "Please select a course." && (
                    <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">
                      Please select a course to schedule the meeting for.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Date & Time Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                Date & Time
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Start Date *
                  </label>
                  <Input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) =>
                      setFormData({ ...formData, start_date: e.target.value })
                    }
                    disabled={loading}
                    required
                    className="border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Time *
                  </label>
                  <Input
                    type="time"
                    value={formData.start_time}
                    onChange={(e) =>
                      setFormData({ ...formData, start_time: e.target.value })
                    }
                    disabled={loading}
                    required
                    className="border-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Timezone
                  </label>
                  <Select
                    value={formData.timezone}
                    onValueChange={(value) =>
                      setFormData({ ...formData, timezone: value })
                    }
                    disabled={loading}
                  >
                    <SelectTrigger className="border-gray-300">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-800">
                      {timezones.map((tz) => (
                        <SelectItem key={tz} value={tz} className="dark:text-white">
                          {tz}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (minutes) *
                  </label>
                  <Input
                    type="number"
                    min="15"
                    max="480"
                    value={formData.duration}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        duration: parseInt(e.target.value),
                      })
                    }
                    disabled={loading}
                    required
                    className="border-gray-300"
                  />
                </div>
              </div>
            </div>

            {/* Recurring Meeting Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Repeat className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  Recurring Classes
                </h2>
                <div className="flex items-center gap-2">
                  <Label htmlFor="recurring-toggle" className="text-sm text-gray-700 dark:text-gray-300">
                    Click Here.
                  </Label>
                  <Switch
                    id="recurring-toggle"
                    checked={formData.is_recurring}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, is_recurring: checked })
                    }
                    disabled={loading}
                    className=""
                  />
                </div>
              </div>

              {formData.is_recurring && (
                <div className="space-y-6 mt-6">
                  {/* Recurrence Type Selection */}
                  <div>
                    <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                      Recurrence Type
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        type="button"
                        variant={formData.recurrence_type === "daily" ? "default" : "outline"}
                        onClick={() =>
                          setFormData({ ...formData, recurrence_type: "daily", selected_dates: [] })
                        }
                        className="w-full"
                      >
                        Daily
                      </Button>
                      <Button
                        type="button"
                        variant={formData.recurrence_type === "weekly" ? "default" : "outline"}
                        onClick={() =>
                          setFormData({ ...formData, recurrence_type: "weekly", selected_dates: [] })
                        }
                        className="w-full"
                      >
                        Weekly
                      </Button>
                      <Button
                        type="button"
                        variant={formData.recurrence_type === "monthly" ? "default" : "outline"}
                        onClick={() =>
                          setFormData({ ...formData, recurrence_type: "monthly", selected_dates: [] })
                        }
                        className="w-full"
                      >
                        Monthly
                      </Button>
                      <Button
                        type="button"
                        variant={formData.selected_dates.length > 0 ? "default" : "outline"}
                        onClick={() => {
                          setFormData({ ...formData, recurrence_type: "", selected_dates: [] });
                          setShowCalendar(true);
                        }}
                        className="w-full"
                      >
                        Custom Dates
                      </Button>
                    </div>
                  </div>

                  {/* Custom Calendar for Specific Dates */}
                  {showCalendar && (
                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Select Specific Dates</h3>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowCalendar(false)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Calendar Header */}
                      <div className="flex items-center justify-between mb-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => navigateMonth("prev")}
                        >
                          ←
                        </Button>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {calendarMonth.toLocaleDateString("en-US", {
                            month: "long",
                            year: "numeric",
                          })}
                        </h4>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => navigateMonth("next")}
                        >
                          →
                        </Button>
                      </div>

                      {/* Calendar Grid */}
                      <div className="grid grid-cols-7 gap-1 mb-2">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                          <div key={day} className="text-center text-xs font-medium text-gray-500 dark:text-gray-400 py-2">
                            {day}
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1">
                        {getDaysInMonth(calendarMonth).map((date, idx) => {
                          if (!date) {
                            return <div key={idx} className="aspect-square" />;
                          }
                          const isSelected = isDateSelected(date);
                          const isPast = isDatePast(date);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => !isPast && toggleDateSelection(date)}
                              disabled={isPast}
                              className={`aspect-square rounded-md text-sm font-medium transition-colors ${
                                isSelected
                                  ? "bg-blue-600 dark:bg-blue-500 text-white hover:bg-blue-700 dark:hover:bg-blue-600"
                                  : isPast
                                  ? "text-gray-300 dark:text-gray-600 cursor-not-allowed bg-gray-100 dark:bg-gray-800"
                                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 border border-gray-200 dark:border-gray-600"
                              }`}
                            >
                              {date.getDate()}
                            </button>
                          );
                        })}
                      </div>

                      {/* Selected Dates Display */}
                      {formData.selected_dates.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Selected Dates ({formData.selected_dates.length}):
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {formData.selected_dates.map((date) => {
                              // Parse date string in local timezone to avoid timezone shifts
                              const [year, month, day] = date.split('-').map(Number);
                              const dateObj = new Date(year, month - 1, day);
                              return (
                                <Badge
                                  key={date}
                                  variant="secondary"
                                  className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800"
                                >
                                  {format(dateObj, "EEE, MMM d, yyyy")}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFormData((prev) => ({
                                        ...prev,
                                        selected_dates: prev.selected_dates.filter((d) => d !== date),
                                      }));
                                    }}
                                    className="ml-1 hover:text-red-600 dark:hover:text-red-400"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </Badge>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Recurrence Pattern Options */}
                  {formData.recurrence_type && (
                    <div className="space-y-4">
                      {/* Repeat Interval */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                          Repeat Every
                        </Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="1"
                            max="12"
                            value={formData.repeat_interval}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                repeat_interval: parseInt(e.target.value) || 1,
                              })
                            }
                            className="w-20 border-gray-300"
                          />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {formData.recurrence_type === "daily"
                              ? "day(s)"
                              : formData.recurrence_type === "weekly"
                              ? "week(s)"
                              : "month(s)"}
                          </span>
                        </div>
                      </div>

                      {/* Weekly Days Selection */}
                      {formData.recurrence_type === "weekly" && (
                        <div>
                          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                            Select Days of Week
                          </Label>
                          <div className="flex flex-wrap gap-2">
                            {weekDays.map((day) => (
                              <Button
                                key={day.value}
                                type="button"
                                variant={
                                  formData.weekly_days.includes(day.value)
                                    ? "default"
                                    : "outline"
                                }
                                size="sm"
                                onClick={() => toggleWeeklyDay(day.value)}
                                className={
                                  formData.weekly_days.includes(day.value)
                                    ? "bg-blue-600 hover:bg-blue-700"
                                    : ""
                                }
                              >
                                {day.label}
                              </Button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* End Condition */}
                      <div>
                        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                          End Condition
                        </Label>
                        <div className="flex gap-4 mb-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              id="end-date"
                              name="end-type"
                              checked={formData.end_type === "date"}
                              onChange={() =>
                                setFormData({ ...formData, end_type: "date" })
                              }
                              className="w-4 h-4 text-blue-600"
                            />
                            <Label htmlFor="end-date" className="text-sm text-gray-700 dark:text-gray-300">
                              End Date
                            </Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="radio"
                              id="end-count"
                              name="end-type"
                              checked={formData.end_type === "count"}
                              onChange={() =>
                                setFormData({ ...formData, end_type: "count" })
                              }
                              className="w-4 h-4 text-blue-600 dark:text-blue-400"
                            />
                            <Label htmlFor="end-count" className="text-sm text-gray-700 dark:text-gray-300">
                              After Occurrences
                            </Label>
                          </div>
                        </div>
                        {formData.end_type === "date" ? (
                          <Input
                            type="date"
                            value={formData.end_date}
                            onChange={(e) =>
                              setFormData({ ...formData, end_date: e.target.value })
                            }
                            min={formData.start_date}
                            className="border-gray-300"
                          />
                        ) : (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              min="1"
                              max="50"
                              value={formData.end_times}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  end_times: parseInt(e.target.value) || 1,
                                })
                              }
                              className="w-24 border-gray-300"
                            />
                            <span className="text-sm text-gray-600 dark:text-gray-400">occurrences</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-4">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {editingMeetingId ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>
                    <Calendar className="w-4 h-4 mr-2" />
                    {editingMeetingId ? "Update Meeting" : "Schedule Meeting"}
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => window.history.back()}
                className="px-6"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
};

export default ScheduleMeeting;
