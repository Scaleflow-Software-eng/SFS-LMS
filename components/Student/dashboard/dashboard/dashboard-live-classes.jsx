"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  PlayCircle,
  CalendarDays,
  Clock,
  MessageCircle,
  Download,
  MapPin,
  Mic2,
  Laptop,
  ClipboardCheck,
  Loader2,
  AlertCircle,
  Video,
  Eye,
  EyeOff
} from "lucide-react"
import { joinZoomMeeting, getZoomToken } from "@/lib/zoom"
import { format, parseISO, isPast, isFuture, addMinutes, isToday, isTomorrow, differenceInDays } from "date-fns"
import { trackMeetingJoin, trackMeetingLeave } from "@/lib/meeting-tracking"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const resourceLinks = [
  { icon: MessageCircle, label: "Cohort chat", helper: "Discuss before class" },
  { icon: Download, label: "Pre-read deck", helper: "Download PDF" },
  { icon: Mic2, label: "Mic check room", helper: "Test your setup" },
  { icon: Laptop, label: "Replay vault", helper: "Watch recordings" },
]

const attendanceChecklist = [
  "Join lobby 5 minutes early",
  "Mark presence in the live poll",
  "Participate in one breakout activity",
  "Submit reflection note",
]

// Pure helpers outside the component — never recreated
function expandLiveSessions(sessionsOrMeetings) {
  const out = []
  for (const item of sessionsOrMeetings || []) {
    const sessionDates = item.session_dates
    if (Array.isArray(sessionDates) && sessionDates.length > 0) {
      sessionDates.forEach((dateOrObj, idx) => {
        const startTime =
          typeof dateOrObj === "string"
            ? dateOrObj
            : (dateOrObj?.session_start_time ?? dateOrObj?.start_time ?? item.start_time)
        out.push({
          ...item,
          id: dateOrObj?.id || `${item.meeting_id || item.id}-${startTime}-${idx}`,
          session_id: dateOrObj?.id,
          start_time: startTime,
          join_url: item.join_url,
          meeting_id: item.meeting_id,
        })
      })
    } else if (Array.isArray(item.sessions) && item.sessions.length > 0) {
      item.sessions.forEach((s) => {
        out.push({
          ...item,
          id: s.id || item.id,
          session_id: s.id,
          start_time: s.session_start_time || s.start_time || item.start_time,
          join_url: s.join_url || item.join_url,
          meeting_id: s.meeting_id || item.meeting_id,
        })
      })
    } else {
      out.push(item)
    }
  }
  return out
}

function getMeetingStatus(meeting) {
  if (!meeting.start_time) {
    return { label: "Unknown", variant: "outline", color: "bg-gray-100 text-gray-600" }
  }
  const startTime = parseISO(meeting.start_time)
  const endTime = meeting.end_time
    ? parseISO(meeting.end_time)
    : addMinutes(startTime, meeting.duration || 60)

  if (isFuture(startTime)) {
    return { label: "Upcoming", variant: "secondary", color: "bg-blue-100 text-blue-600" }
  } else if (!isPast(endTime)) {
    return { label: "Live Now", variant: "default", color: "bg-green-100 text-green-600" }
  } else {
    return { label: "Completed", variant: "outline", color: "bg-gray-100 text-gray-600" }
  }
}

function formatMeetingTime(startTime, duration) {
  if (!startTime) return { date: "", time: "", endTime: "", fullRange: "" }
  const start = parseISO(startTime)
  const dur = duration || 60
  const end = addMinutes(start, dur)
  return {
    date: format(start, "MMM d, yyyy"),
    time: format(start, "h:mm a"),
    endTime: format(end, "h:mm a"),
    fullRange: `${format(start, "h:mm a")} - ${format(end, "h:mm a")}`,
  }
}

function formatSessionDate(startTime) {
  if (!startTime) return "N/A"
  const date = parseISO(startTime)
  if (isToday(date)) return "Today"
  if (isTomorrow(date)) return "Tomorrow"
  return format(date, "EEEE")
}

function formatSessionTime(startTime, duration) {
  if (!startTime) return "N/A"
  const start = parseISO(startTime)
  const end = addMinutes(start, duration || 60)
  return `${format(start, "h:mm a")} - ${format(end, "h:mm a")}`
}

function getSessionStatus(startTime, endTime, duration) {
  if (!startTime) return "Upcoming"
  const start = parseISO(startTime)
  const end = endTime ? parseISO(endTime) : addMinutes(start, duration || 60)
  if (isFuture(start)) {
    const daysUntil = differenceInDays(start, new Date())
    return daysUntil === 0 ? "Starting Soon" : "Upcoming"
  } else if (!isPast(end)) {
    return "Live Now"
  }
  return "Completed"
}

function normalizeMeetingsFromCourses(courses) {
  let result = []
  courses.forEach((course) => {
    const expanded = expandLiveSessions(course.live_sessions)
    const withCourse = expanded.map((session) => ({
      ...session,
      course_title: course.course_title,
      course_id: course.course_id,
      course_image: course.course_image,
      title: session.topic || session.title,
      instructor: session.instructor,
      duration: session.duration_minutes || session.duration,
      meeting_id: session.meeting_id,
      id: session.session_id || session.meeting_id || session.id,
    }))
    result = [...result, ...withCourse]
  })
  return result
}

export function DashboardLiveClasses() {
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [joiningMeetingId, setJoiningMeetingId] = useState(null)
  const [userName, setUserName] = useState("")
  const [userEmail, setUserEmail] = useState("")
  const [showPasswords, setShowPasswords] = useState({})

  useEffect(() => {
    const storedName = localStorage.getItem("userName") || localStorage.getItem("name") || "Student"
    const storedEmail = localStorage.getItem("userEmail") || localStorage.getItem("email") || ""
    setUserName(storedName)
    setUserEmail(storedEmail)
  }, [])

  const fetchMeetings = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken")
      if (!token) throw new Error("Authentication required. Please login again.")

      const response = await fetch(`${API_BASE_URL}/zoom/student/live-sessions`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        if (response.status === 404) { setMeetings([]); return }
        throw new Error(`Failed to fetch meetings: ${response.status}`)
      }

      const data = await response.json()
      setMeetings(normalizeMeetingsFromCourses(data.courses || []))
    } catch (err) {
      console.error("Error fetching meetings:", err)
      setError(err?.message || "Failed to load meetings")
      setMeetings([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchMeetings() }, [fetchMeetings])

  // ── Derived state — only recomputed when `meetings` changes ──────────────
  const upcomingMeetings = useMemo(
    () =>
      meetings
        .filter((m) => m.start_time && isFuture(parseISO(m.start_time)))
        .sort((a, b) => parseISO(a.start_time).getTime() - parseISO(b.start_time).getTime()),
    [meetings]
  )

  const liveMeetings = useMemo(
    () =>
      meetings.filter((m) => {
        if (!m.start_time) return false
        const start = parseISO(m.start_time)
        const end = m.end_time ? parseISO(m.end_time) : addMinutes(start, m.duration || 60)
        return !isFuture(start) && !isPast(end)
      }),
    [meetings]
  )

  const pastMeetings = useMemo(
    () =>
      meetings
        .filter((m) => {
          if (!m.start_time) return false
          const start = parseISO(m.start_time)
          const end = m.end_time ? parseISO(m.end_time) : addMinutes(start, m.duration || 60)
          return isPast(end)
        })
        .sort((a, b) => parseISO(b.start_time).getTime() - parseISO(a.start_time).getTime()),
    [meetings]
  )

  const nextMeeting = upcomingMeetings[0]
  const currentMeeting = liveMeetings[0]

  // ── Stable join handler ──────────────────────────────────────────────────
  const handleJoinMeeting = useCallback(
    async (meeting) => {
      try {
        setJoiningMeetingId(meeting.id)
        setError(null)

        const studentId = localStorage.getItem("userId") || localStorage.getItem("user_id") || ""
        const studentEmail = userEmail || localStorage.getItem("userEmail") || "student@example.com"
        const studentName = userName || localStorage.getItem("userName") || "Student"
        const meetingId = meeting.id || meeting.meeting_id || ""
        const meetingSessionId = meeting.session_id || meeting.meeting_session_id || null

        const joinTime = new Date().toISOString()
        await trackMeetingJoin(meetingId, meetingSessionId, studentId, studentEmail, studentName)
        sessionStorage.setItem(`meeting_join_${meetingId}`, joinTime)
        sessionStorage.setItem(`meeting_id_${meetingId}`, meetingId)
        if (meetingSessionId) sessionStorage.setItem(`meeting_session_${meetingId}`, meetingSessionId)

        if (meeting.join_url) {
          window.open(meeting.join_url, "_blank")
          return
        }

        if (!meeting.meeting_number) {
          setError("Meeting number or join URL is missing")
          return
        }

        const meetingNumber = String(meeting.meeting_number)
        const token = await getZoomToken(meetingNumber)
        await joinZoomMeeting({
          meetingNumber,
          userEmail: studentEmail,
          userName: studentName,
          zoomToken: token,
          leaveUrl: window.location.origin + "/student/live-classes/dashboard",
        })
      } catch (err) {
        console.error("Error joining meeting:", err)
        setError(err?.message || "Failed to join meeting")
      } finally {
        setJoiningMeetingId(null)
      }
    },
    [userEmail, userName]
  )

  const handleJoinSession = useCallback(
    (session) => {
      if (session.join_url) window.open(session.join_url, "_blank")
      else handleJoinMeeting(session)
    },
    [handleJoinMeeting]
  )

  // ── Beacon-based leave tracking — stable ref, no userEmail dependency loop
  useEffect(() => {
    const handleBeforeUnload = () => {
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken")
      if (!token || !navigator.sendBeacon) return

      const keys = Object.keys(sessionStorage).filter((k) => k.startsWith("meeting_join_"))
      keys.forEach((key) => {
        const meetingId = key.replace("meeting_join_", "")
        const joinTime = sessionStorage.getItem(key)
        const meetingSessionId = sessionStorage.getItem(`meeting_session_${meetingId}`)
        const studentId = localStorage.getItem("userId") || localStorage.getItem("user_id") || ""
        const email = localStorage.getItem("userEmail") || localStorage.getItem("email") || "student@example.com"

        if (!joinTime) return

        const leaveTime = new Date().toISOString()
        const durationMinutes = Math.round(
          (new Date(leaveTime).getTime() - new Date(joinTime).getTime()) / 60000
        )

        navigator.sendBeacon(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/zoom/meeting-attendance/leave`,
          new Blob(
            [JSON.stringify({
              meeting_id: meetingId,
              meeting_session_id: meetingSessionId || undefined,
              student_id: studentId,
              student_email: email,
              leave_time: leaveTime,
              duration_minutes: durationMinutes,
              status: "left",
            })],
            { type: "application/json" }
          )
        )

        sessionStorage.removeItem(key)
        sessionStorage.removeItem(`meeting_id_${meetingId}`)
        sessionStorage.removeItem(`meeting_session_${meetingId}`)
      })
    }

    // Only fires on actual page unload — not on every unmount/remount
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, []) // ← empty deps: reads localStorage directly at unload time, no stale closure risk

  const togglePasswordVisibility = useCallback((sessionId) => {
    setShowPasswords((prev) => ({ ...prev, [sessionId]: !prev[sessionId] }))
  }, [])

  // ────────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  if (error && meetings.length === 0) {
    return (
      <Card className="border-none bg-white shadow-md">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <p className="text-lg font-semibold text-gray-900 mb-2">Failed to load meetings</p>
          <p className="text-sm text-gray-600 mb-4">{error}</p>
          <Button onClick={fetchMeetings} variant="outline">Try Again</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* ── Hero banner ─────────────────────────────────────────────────── */}
      <Card className="border-none bg-gradient-to-br from-indigo-100 via-white to-slate-100 shadow-lg">
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <Badge className="bg-indigo-600 text-white">Live class hub</Badge>
            <h1 className="text-2xl font-semibold text-gray-900">Stay ready for your upcoming sessions</h1>
            <p className="text-sm text-gray-600">
              Get the agenda, resources, and attendance requirements for your cohort's live classes.
            </p>
          </div>
          {currentMeeting ? (
            <Button
              onClick={() => handleJoinMeeting(currentMeeting)}
              disabled={joiningMeetingId === currentMeeting.id}
              className="w-full bg-green-600 hover:bg-green-700 md:w-auto"
            >
              {joiningMeetingId === currentMeeting.id ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Joining...</>
              ) : (
                <><Video className="mr-2 h-4 w-4" /> Join Live Meeting</>
              )}
            </Button>
          ) : nextMeeting ? (
            <Button
              onClick={() => handleJoinMeeting(nextMeeting)}
              disabled={joiningMeetingId === nextMeeting.id}
              className="w-full bg-indigo-600 hover:bg-indigo-700 md:w-auto"
            >
              {joiningMeetingId === nextMeeting.id ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Joining...</>
              ) : (
                <><PlayCircle className="mr-2 h-4 w-4" /> Join Next Meeting</>
              )}
            </Button>
          ) : (
            <Button disabled className="w-full bg-gray-400 md:w-auto">
              <PlayCircle className="mr-2 h-4 w-4" /> No Upcoming Meetings
            </Button>
          )}
        </CardContent>
      </Card>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertCircle className="h-5 w-5" />
              <p className="text-sm">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Upcoming schedule ───────────────────────────────────────────── */}
      <Card className="border-none bg-white/90 shadow-xl shadow-indigo-100/60 backdrop-blur">
        <CardHeader className="flex flex-col gap-3 border-b border-gray-100/80 pb-4 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-lg">Upcoming live schedule</CardTitle>
            <p className="text-sm text-gray-500">Sync with your calendar and set reminders</p>
          </div>
          <Button variant="ghost" size="sm" className="text-indigo-600 hover:bg-indigo-50">
            Export calendar
          </Button>
        </CardHeader>
        <CardContent className="divide-y divide-gray-100/80">
          {upcomingMeetings.length === 0 ? (
            <div className="text-center py-8">
              <CalendarDays className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No upcoming live sessions scheduled</p>
            </div>
          ) : (
            upcomingMeetings.slice(0, 5).map((session, index) => {
              const sessionDate = formatSessionDate(session.start_time)
              const sessionTime = formatSessionTime(session.start_time, session.duration)
              const status = getSessionStatus(session.start_time, session.end_time, session.duration)
              const sessionKey = session.id || session.meeting_id

              return (
                <div key={sessionKey} className="flex flex-col gap-4 py-4">
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-gray-800">{session.title}</p>
                    {session.instructor && (
                      <p className="text-sm text-gray-500">Facilitator: {session.instructor}</p>
                    )}
                    {(session.course || session.course_title) && (
                      <p className="text-xs text-gray-400">
                        Course: {session.course || session.course_title}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-4 w-4" /> {sessionDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-4 w-4" /> {sessionTime}
                    </span>
                  </div>

                  {session.password && (
                    <div className="rounded-xl bg-amber-50 p-3 border border-amber-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-amber-900">Meeting Password:</p>
                          <p className="text-sm font-mono text-amber-700">
                            {showPasswords[sessionKey] ? session.password : "••••••••"}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => togglePasswordVisibility(sessionKey)}
                          className="text-amber-600 hover:bg-amber-100"
                        >
                          {showPasswords[sessionKey] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="bg-indigo-50 text-indigo-600">
                      {status}
                    </Badge>
                    {(session.join_url || session.start_time) && (
                      <Button
                        size="sm"
                        onClick={() => handleJoinSession(session)}
                        disabled={joiningMeetingId === sessionKey}
                        className="bg-indigo-600 hover:bg-indigo-700"
                      >
                        {joiningMeetingId === sessionKey ? (
                          <><Loader2 className="mr-2 h-3 w-3 animate-spin" /> Joining...</>
                        ) : (
                          index === 0 ? "Join lobby" : "Join"
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      {/* ── Main grid ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-none bg-white shadow-md shadow-indigo-100">
          <CardHeader className="border-b border-gray-100 pb-4">
            <CardTitle className="text-lg">
              {currentMeeting ? "Live Meeting" : nextMeeting ? "Next Meeting" : "Upcoming Meetings"}
            </CardTitle>
            {nextMeeting && (
              <p className="text-sm text-gray-500">
                {nextMeeting.title} · {formatMeetingTime(nextMeeting.start_time, nextMeeting.duration).time}
              </p>
            )}
          </CardHeader>
          <CardContent className="space-y-4 py-5">
            {upcomingMeetings.length === 0 && liveMeetings.length === 0 ? (
              <div className="text-center py-8">
                <CalendarDays className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No upcoming meetings scheduled</p>
              </div>
            ) : (
              <>
                {currentMeeting && (
                  <div className="rounded-2xl border-2 border-green-200 bg-green-50/60 p-4 mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <Badge className="bg-green-600 text-white">Live Now</Badge>
                      <Button
                        size="sm"
                        onClick={() => handleJoinMeeting(currentMeeting)}
                        disabled={joiningMeetingId === currentMeeting.id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {joiningMeetingId === currentMeeting.id ? (
                          <><Loader2 className="mr-2 h-3 w-3 animate-spin" /> Joining...</>
                        ) : (
                          <><Video className="mr-2 h-3 w-3" /> Join Now</>
                        )}
                      </Button>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{currentMeeting.title}</h3>
                    {currentMeeting.description && (
                      <p className="text-sm text-gray-600 mb-3">{currentMeeting.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatMeetingTime(currentMeeting.start_time, currentMeeting.duration).fullRange}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" /> Virtual classroom · Zoom
                      </span>
                    </div>
                  </div>
                )}

                {upcomingMeetings.slice(0, 3).map((meeting) => {
                  const timeInfo = formatMeetingTime(meeting.start_time, meeting.duration)
                  const status = getMeetingStatus(meeting)
                  return (
                    <div
                      key={meeting.id}
                      className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-slate-50/60 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-3">
                          <Badge className={status.color}>{status.label}</Badge>
                          <p className="text-base font-semibold text-gray-800">{meeting.title}</p>
                        </div>
                        {meeting.description && (
                          <p className="text-sm text-gray-500">{meeting.description}</p>
                        )}
                        {meeting.course && (
                          <p className="text-xs text-gray-400">Course: {meeting.course}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-2">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" /> {timeInfo.date}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {timeInfo.fullRange}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 sm:items-end">
                        <div className="rounded-xl bg-white px-4 py-3 text-sm text-gray-600 shadow-sm">
                          <p className="font-semibold text-gray-800">{timeInfo.time}</p>
                          <p className="text-xs text-gray-500">Duration · {meeting.duration || 60} min</p>
                        </div>
                        {meeting.start_time && isFuture(parseISO(meeting.start_time)) && (
                          <Button
                            size="sm"
                            onClick={() => handleJoinMeeting(meeting)}
                            disabled={joiningMeetingId === meeting.id}
                            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700"
                          >
                            {joiningMeetingId === meeting.id ? (
                              <><Loader2 className="mr-2 h-3 w-3 animate-spin" /> Joining...</>
                            ) : (
                              <><PlayCircle className="mr-2 h-3 w-3" /> Join</>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </>
            )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6">
          <Card className="border-none bg-white shadow-md shadow-indigo-100">
            <CardHeader className="border-b border-gray-100 pb-4">
              <CardTitle className="text-lg">Attendance checklist</CardTitle>
              <p className="text-sm text-gray-500">
                Complete these actions to secure your live attendance credit.
              </p>
            </CardHeader>
            <CardContent className="space-y-3 py-5">
              {attendanceChecklist.map((step) => (
                <div key={step} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3">
                  <ClipboardCheck className="mt-0.5 h-4 w-4 flex-none text-indigo-600" />
                  <p className="text-sm text-gray-600">{step}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none bg-white shadow-md shadow-indigo-100">
            {/* <CardHeader className="border-b border-gray-100 pb-4">
              <CardTitle className="text-lg">Cohort resources</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {resourceLinks.map((resource) => (
                <div
                  key={resource.label}
                  className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-slate-50/80 p-4"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <resource.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{resource.label}</p>
                    <p className="text-xs text-gray-500">{resource.helper}</p>
                  </div>
                </div>
              ))}
            </CardContent> */}
           <CardHeader className="border-b border-gray-100 pb-4">
            <CardTitle className="text-lg">Recent Meetings</CardTitle>
            <p className="text-sm text-gray-500">Past meetings and recordings</p>
          </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {pastMeetings.slice(0, 3).map((meeting) => {
              const timeInfo = formatMeetingTime(meeting.start_time, meeting.duration)
              const replayUrl = meeting.join_url || meeting.meeting_url
              return (
                <div key={meeting.id} className="rounded-2xl border border-gray-100 bg-slate-50/70 p-4">
                  <p className="text-sm font-semibold text-gray-800">{meeting.title}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    {timeInfo.date} · {meeting.duration || 60} min
                  </p>
                  {meeting.course && (
                    <p className="mt-1 text-xs text-gray-400">Course: {meeting.course}</p>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 w-full border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                    onClick={() => replayUrl ? window.open(replayUrl, "_blank") : alert("Recording not available yet")}
                  >
                    {replayUrl ? "Watch Replay" : "No Recording"}
                  </Button>
                </div>
              )
            })}
          </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Past meetings ───────────────────────────────────────────────── */}
      {/* {pastMeetings.length > 0 && (
        <Card className="border-none bg-white shadow-md shadow-indigo-100">
          
          
        </Card>
      )} */}
    </div>
  )
}