"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Plus, Calendar, Users, Clock, Loader2, RefreshCw, Trash2, Edit2, CheckCircle2, AlertCircle, Download, PlayCircle } from "lucide-react";
import Link from 'next/link';

interface TeacherLiveClass {
  id: string;
  meeting_id: string;
  meeting_uuid: string;
  topic: string;
  agenda?: string;
  description?: string;
  teacher_id: string;
  teacher_name: string;
  teacher_email: string;
  course_id: string;
  join_url: string;
  start_url: string;
  duration: number;
  type: number;
  start_time: string;
  timezone: string;
  password?: string;
  max_participants?: number;
  status: "active" | "inactive";
  created_at: string;
  /** When expanded from sessions, unique id for this occurrence (e.g. session id) */
  sessionId?: string;
}

/** Backend may attach sessions[] to a meeting (custom dates / recurrence). */
interface ZoomSession {
  id?: string;
  meeting_id: string;
  session_start_time: string;
  start_time?: string;
  join_url: string;
  timezone?: string;
  [key: string]: unknown;
}

interface Recording {
  id: string;
  meeting_id: string;
  topic: string;
  start_time: string;
  duration: number;
  recording_url?: string;
  download_url?: string;
}

export default function TeacherLiveClassesPage() {
  const [todaysMeetings, setTodaysMeetings] = useState<TeacherLiveClass[]>([]);
  const [pastMeetings, setPastMeetings] = useState<TeacherLiveClass[]>([]);
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null);

  useEffect(() => {
    fetchTeacherMeetings();
  }, []);

  const fetchTeacherMeetings = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) {
        throw new Error("Authentication required");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/zoom/teacher/meetings`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch meetings");
      }

      const data = await response.json();
      const meetingsList = Array.isArray(data.meetings) ? data.meetings : [];

      // Expand each meeting into one display item per session (so custom dates show as separate cards)
      const displayItems: TeacherLiveClass[] = [];
      meetingsList.forEach((meeting: TeacherLiveClass & { sessions?: ZoomSession[] }) => {
        const sessions = meeting.sessions;
        if (Array.isArray(sessions) && sessions.length > 0) {
          sessions.forEach((session: ZoomSession) => {
            const startTime = session.session_start_time || session.start_time || meeting.start_time;
            displayItems.push({
              ...meeting,
              id: (session.id || `${meeting.meeting_id}-${startTime}`) as string,
              sessionId: session.id as string | undefined,
              start_time: startTime,
              join_url: session.join_url || meeting.join_url,
            });
          });
        } else {
          displayItems.push(meeting);
        }
      });

      const now = Date.now();

      // Separate into: upcoming/ongoing and completed (by each item's start_time)
      const upcomingAndOngoing: TeacherLiveClass[] = [];
      const allEnded: TeacherLiveClass[] = [];

      displayItems.forEach((item: TeacherLiveClass) => {
        const meetingStartTime = new Date(item.start_time).getTime();
        const meetingEndTime = meetingStartTime + (item.duration * 60 * 1000);

        if (meetingEndTime <= now) {
          allEnded.push(item);
        } else {
          upcomingAndOngoing.push(item);
        }
      });
      
      // Sort upcoming/ongoing meetings by start time (earliest first)
      upcomingAndOngoing.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
      
      // Sort all ended meetings by date (most recent first) and take last 3
      allEnded.sort((a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime());
      const last3Ended = allEnded.slice(0, 3);
      
      setTodaysMeetings(upcomingAndOngoing);
      setPastMeetings(last3Ended);
      
      // Debug logging
      console.log('📊 Current Time:', new Date(now).toLocaleString());
      console.log('✅ Upcoming/Ongoing Meetings:', upcomingAndOngoing.length);
      console.log('❌ Ended Meetings:', allEnded.length);
      
      // TODO: Fetch recordings when API is available
      // For now, use empty array
      setRecordings([]);
      
    } catch (err) {
      console.error("Error fetching meetings:", err);
      setError(err instanceof Error ? err.message : "Failed to load meetings");
    } finally {
      setLoading(false);
    }
  };

  /** Delete one session (one date) – keeps the meeting and other sessions. */
  const handleDeleteOneSession = async (sessionId: string) => {
    if (!confirm("Remove this date only? The rest of the series will stay.")) return;
    try {
      setDeletingSessionId(sessionId);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required");
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const res = await fetch(`${backendUrl}/zoom/teacher/sessions/${sessionId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { detail?: string }).detail || "Failed to delete session");
      }
      await fetchTeacherMeetings();
      alert("Session removed.");
    } catch (err) {
      console.error("Error deleting session:", err);
      alert(err instanceof Error ? err.message : "Failed to delete session");
    } finally {
      setDeletingSessionId(null);
    }
  };

  /** Delete entire meeting (all occurrences/sessions). */
  const handleDeleteEntireMeeting = async (meetingId: string, userEmail: string) => {
    if (!confirm("Delete the entire series? All occurrences will be removed.")) return;
    try {
      setDeleting(meetingId);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required");
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
      const params = new URLSearchParams({ user_email: userEmail });
      const res = await fetch(
        `${backendUrl}/zoom/teacher/meetings/${meetingId}?${params}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { detail?: string }).detail || "Failed to delete meeting");
      }
      await fetchTeacherMeetings();
      alert("Meeting and all occurrences deleted.");
    } catch (err) {
      console.error("Error deleting meeting:", err);
      alert(err instanceof Error ? err.message : "Failed to delete meeting");
    } finally {
      setDeleting(null);
    }
  };

  const getMeetingStatus = (meeting: TeacherLiveClass) => {
    const now = Date.now();
    const startTime = new Date(meeting.start_time).getTime();
    const endTime = startTime + (meeting.duration * 60 * 1000);
    
    if (now < startTime) return "upcoming";
    if (now >= startTime && now < endTime) return "live";
    return "ended";
  };

  const getStatusBadge = (meeting: TeacherLiveClass) => {
    const status = getMeetingStatus(meeting);
    
    switch (status) {
      case "live":
        return (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-semibold">
            <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
            LIVE NOW
          </div>
        );
      case "upcoming":
        return (
          <div className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
            UPCOMING
          </div>
        );
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      if (date.toDateString() === today.toDateString()) {
        return "Today";
      } else if (date.toDateString() === tomorrow.toDateString()) {
        return "Tomorrow";
      }
      
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    } catch {
      return "Invalid date";
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return "Invalid time";
    }
  };

  const sortedTodaysMeetings = [...todaysMeetings].sort((a, b) => {
    const statusA = getMeetingStatus(a);
    const statusB = getMeetingStatus(b);
    
    if (statusA === "live" && statusB !== "live") return -1;
    if (statusA !== "live" && statusB === "live") return 1;
    
    return new Date(a.start_time).getTime() - new Date(b.start_time).getTime();
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-indigo-600" />
          <p className="text-gray-600 font-medium">Loading your meetings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Enhanced Header */}
        <div className="bg-pink-50 dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Zoom Meetings</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Manage your upcoming, ongoing, and completed teaching sessions
              </p>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                variant="outline"
                onClick={fetchTeacherMeetings}
                className="gap-2 flex-1 sm:flex-initial"
                size="lg"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
              <Link href="/teacher/schedule" className="flex-1 sm:flex-initial">
                <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white w-full" size="lg">
                  <Plus className="w-4 h-4" />
                  New Meeting
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Stats */}
          {(todaysMeetings.length > 0 || pastMeetings.length > 0) && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
              <div className="text-center">
                <p className="text-2xl font-bold text-indigo-600">{todaysMeetings.length}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Active</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">
                  {todaysMeetings.filter(c => getMeetingStatus(c) === "live").length}
                </p>
                <p className="text-xs text-gray-600 mt-1">Live Now</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {todaysMeetings.filter(c => getMeetingStatus(c) === "upcoming").length}
                </p>
                <p className="text-xs text-gray-600 mt-1">Upcoming</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-600">
                  {pastMeetings.length}
                </p>
                <p className="text-xs text-gray-600 mt-1">Completed</p>
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-red-800 font-medium">Error loading meetings</p>
                  <p className="text-red-600 text-sm mt-1">{error}</p>
                </div>
                <Button onClick={fetchTeacherMeetings} variant="outline" size="sm">
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Meetings Grid */}
        {todaysMeetings.length === 0 && pastMeetings.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300 dark:border-gray-600 bg-white/50 dark:bg-gray-800/50">
            <CardContent className="p-12 text-center">
              <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Video className="w-10 h-10 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No Meetings</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                You don&apos;t have any meetings scheduled for today. Create your first meeting to get started!
              </p>
              <Link href="/teacher/schedule">
                <Button className="bg-indigo-600 hover:bg-indigo-700" size="lg">
                  <Plus className="w-5 h-5 mr-2" />
                  Create Your First Meeting
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Active/Upcoming Meetings */}
            {todaysMeetings.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Active & Upcoming Meetings</h2>
                  <div className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-sm font-semibold">
                    {todaysMeetings.length} {todaysMeetings.length === 1 ? 'Meeting' : 'Meetings'}
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 -mt-2">
                  Live, upcoming, and scheduled meetings
                </p>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {sortedTodaysMeetings.map((meeting) => {
                    const meetingStatus = getMeetingStatus(meeting);
                    const isLive = meetingStatus === "live";
                    
                    return (
                      <Card 
                        key={meeting.sessionId ?? meeting.id ?? meeting.meeting_id} 
                        className={`group hover:shadow-xl transition-all duration-300 overflow-hidden bg-white dark:bg-gray-800 border-2 ${
                          isLive ? 'border-red-500 shadow-lg shadow-red-100' : 'border-transparent hover:border-indigo-200'
                        }`}
                      >
                        <CardHeader className="pb-4 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug">
                                {meeting.topic}
                              </CardTitle>
                              {meeting.agenda && (
                                <CardDescription className="line-clamp-1 mt-1 text-sm">
                                  {meeting.agenda}
                                </CardDescription>
                              )}
                            </div>
                            {getStatusBadge(meeting)}
                          </div>
                        </CardHeader>
                        
                        <CardContent className="space-y-4">
                          {/* Time & Details */}
                          <div className="space-y-2.5">
                            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                <Calendar className="w-4 h-4 text-indigo-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">{formatDate(meeting.start_time)}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                                <Clock className="w-4 h-4 text-purple-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">
                                  {formatTime(meeting.start_time)} · {meeting.duration} min
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                              <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                                <Users className="w-4 h-4 text-green-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium">
                                  {meeting.max_participants || "Unlimited"} participants
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Meeting ID */}
                          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Meeting ID</p>
                            <p className="text-sm font-mono font-semibold text-gray-900">{meeting.meeting_id}</p>
                          </div>

                          {/* Description */}
                          {meeting.description && (
                            <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                              {meeting.description}
                            </p>
                          )}

                          {/* Actions */}
                          <div className="grid grid-cols-2 gap-2 pt-2">
                            {isLive && meeting.start_url ? (
                              <a href={meeting.start_url} target="_blank" rel="noopener noreferrer" className="col-span-2">
                                <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold shadow-lg shadow-red-200" size="lg">
                                  <Video className="w-4 h-4 mr-2" />
                                  Start Live Class
                                </Button>
                              </a>
                            ) : meeting.start_url ? (
                              <a href={meeting.start_url} target="_blank" rel="noopener noreferrer">
                                <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white" size="sm">
                                  <Video className="w-4 h-4 mr-2" />
                                  Start
                                </Button>
                              </a>
                            ) : null}
                            
                            {meeting.join_url && !isLive && (
                              <a href={meeting.join_url} target="_blank" rel="noopener noreferrer">
                                <Button variant="outline" className="w-full" size="sm">
                                  <Video className="w-4 h-4 mr-2" />
                                  Join
                                </Button>
                              </a>
                            )}
                            
                            {meeting.sessionId ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteOneSession(meeting.sessionId!)}
                                  disabled={deletingSessionId === meeting.sessionId}
                                  className="text-amber-700 hover:text-amber-800 hover:bg-amber-50 hover:border-amber-200"
                                  title="Remove only this date"
                                >
                                  {deletingSessionId === meeting.sessionId ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <>
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Remove this date
                                    </>
                                  )}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteEntireMeeting(meeting.meeting_id, meeting.teacher_email)}
                                  disabled={deleting === meeting.meeting_id}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200"
                                  title="Cancel entire series"
                                >
                                  {deleting === meeting.meeting_id ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <>
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Delete all
                                    </>
                                  )}
                                </Button>
                              </>
                            ) : (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteEntireMeeting(meeting.meeting_id, meeting.teacher_email)}
                                disabled={deleting === meeting.meeting_id}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200 col-span-2"
                              >
                                {deleting === meeting.meeting_id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Past Meetings */}
            {pastMeetings.length > 0 && (
              <div className="space-y-4 mt-8">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recently Completed</h2>
                  <div className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-semibold">
                    Last {pastMeetings.length} {pastMeetings.length === 1 ? 'Meeting' : 'Meetings'}
                  </div>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 -mt-2">
                  Your most recent ended meetings (last 3)
                </p>
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {pastMeetings.map((meeting) => (
                    <Card 
                      key={meeting.sessionId ?? meeting.id ?? meeting.meeting_id} 
                      className="group hover:shadow-lg transition-all duration-300 overflow-hidden bg-white dark:bg-gray-800 border border-gray-200"
                    >
                      <CardHeader className="pb-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-lg font-bold text-gray-900 dark:text-white line-clamp-2 leading-snug">
                              {meeting.topic}
                            </CardTitle>
                            {meeting.agenda && (
                              <CardDescription className="line-clamp-1 mt-1 text-sm">
                                {meeting.agenda}
                              </CardDescription>
                            )}
                          </div>
                          <div className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                            ENDED
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        {/* Time & Details */}
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                              <Calendar className="w-4 h-4 text-indigo-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{formatDate(meeting.start_time)}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                              <Clock className="w-4 h-4 text-purple-600" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">
                                {formatTime(meeting.start_time)} · {meeting.duration} min
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Meeting ID */}
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600">
                          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Meeting ID</p>
                          <p className="text-sm font-mono font-semibold text-gray-900">{meeting.meeting_id}</p>
                        </div>

                        {/* Actions for Past Meetings */}
                        <div className="grid grid-cols-2 gap-2 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-gray-600"
                            disabled
                          >
                            <PlayCircle className="w-4 h-4 mr-2" />
                            Recording Soon
                          </Button>
                          
                          {meeting.sessionId ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteOneSession(meeting.sessionId!)}
                                disabled={deletingSessionId === meeting.sessionId}
                                className="text-amber-700 hover:text-amber-800 hover:bg-amber-50 hover:border-amber-200"
                                title="Remove only this date"
                              >
                                {deletingSessionId === meeting.sessionId ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Remove this date
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteEntireMeeting(meeting.meeting_id, meeting.teacher_email)}
                                disabled={deleting === meeting.meeting_id}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200"
                                title="Cancel entire series"
                              >
                                {deleting === meeting.meeting_id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete all
                                  </>
                                )}
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteEntireMeeting(meeting.meeting_id, meeting.teacher_email)}
                              disabled={deleting === meeting.meeting_id}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 hover:border-red-200"
                            >
                              {deleting === meeting.meeting_id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <>
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Tips Section - Improved Layout */}
        <div className="grid md:grid-cols-2 gap-5 mt-8">
          <Card className="border-0 shadow-md dark:bg-gray-800 bg-gradient-to-br from-green-50 to-emerald-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                Quick Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-700 space-y-2">
              <p className="flex items-start gap-2">
                <span className="text-green-600 font-bold">•</span>
                <span>Click &quot;Start&quot; to launch your meeting before class time</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-600 font-bold">•</span>
                <span>Share the meeting ID or join link with your students</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-600 font-bold">•</span>
                <span>Live meetings appear at the top with a red indicator</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-600 font-bold">•</span>
                <span>All upcoming meetings are shown, sorted by date & time</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-green-600 font-bold">•</span>
                <span>Completed meetings move to &quot;Recently Completed&quot; (last 3 shown)</span>
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md dark:bg-gray-800 bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Video className="w-5 h-5 text-blue-600" />
                Best Practices
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-700 space-y-2">
              <p className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>Test your audio and video 5 minutes before class</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>Enable waiting room for better class management</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>Turn on auto-recording for attendance tracking</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">•</span>
                <span>Allow join before host for student convenience</span>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}