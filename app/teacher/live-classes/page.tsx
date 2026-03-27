"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, Plus, Calendar, Users, Clock, Loader2, RefreshCw, Trash2, Edit2 } from "lucide-react";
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
}

export default function TeacherLiveClassesPage() {
  const [classes, setClasses] = useState<TeacherLiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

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
      setClasses(meetingsList);
    } catch (err) {
      console.error("Error fetching meetings:", err);
      setError(err instanceof Error ? err.message : "Failed to load meetings");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMeeting = async (meetingId: string, userEmail: string) => {
    if (!confirm("Are you sure you want to delete this meeting?")) return;

    try {
      setDeleting(meetingId);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/zoom/teacher/meetings/${meetingId}?user_email=${encodeURIComponent(userEmail)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete meeting");
      }

      setClasses(classes.filter(c => c.meeting_id !== meetingId));
      alert("Meeting deleted successfully");
    } catch (err) {
      console.error("Error deleting meeting:", err);
      alert(err instanceof Error ? err.message : "Failed to delete meeting");
    } finally {
      setDeleting(null);
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-muted-foreground">Loading meetings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              📺 Live Classes
            </h1>
            <p className="text-lg text-gray-600">
              Manage and monitor your live teaching sessions
            </p>
          </div>
          <Link href="/teacher/schedule">
            <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
              <Plus className="w-4 h-4" />
              Create New Meeting
            </Button>
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="border-l-4 border-l-indigo-600">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-indigo-600">{classes.length}</p>
                <p className="text-sm text-gray-600 mt-1">Total Meetings</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-green-600">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{classes.filter(c => c.status === "active").length}</p>
                <p className="text-sm text-gray-600 mt-1">Active</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-blue-600">
            <CardContent className="p-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{classes.reduce((sum, c) => sum + (c.max_participants || 0), 0)}</p>
                <p className="text-sm text-gray-600 mt-1">Total Capacity</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={fetchTeacherMeetings}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 text-center">
              <p className="text-red-600">{error}</p>
              <Button onClick={fetchTeacherMeetings} variant="outline" className="mt-4">
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Meetings Grid */}
        {classes.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="p-12 text-center">
              <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg text-gray-600 mb-4">
                No meetings created yet
              </p>
              <Link href="/teacher/schedule">
                <Button className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Meeting
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {classes.map((meeting) => (
              <Card key={meeting.meeting_id} className="hover:shadow-lg transition-all overflow-hidden border-t-4 border-t-indigo-600">
                <CardHeader className="pb-3 bg-gradient-to-r from-indigo-50 to-blue-50">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="line-clamp-2 text-lg break-words">{meeting.topic}</CardTitle>
                      <CardDescription className="line-clamp-1">{meeting.agenda || "No agenda"}</CardDescription>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${getStatusColor(meeting.status)}`}>
                      {meeting.status.toUpperCase()}
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* Details */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="w-4 h-4 flex-shrink-0" />
                      <span>{formatDate(meeting.start_time)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4 flex-shrink-0" />
                      <span>
                        {formatTime(meeting.start_time)} · {meeting.duration} min
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Users className="w-4 h-4 flex-shrink-0" />
                      <span>
                        Max: {meeting.max_participants || "Unlimited"} participants
                      </span>
                    </div>
                  </div>

                  {/* Meeting ID */}
                  <div className="bg-gray-50 p-2 rounded text-xs text-gray-600 font-mono">
                    ID: <span className="font-semibold">{meeting.meeting_id}</span>
                  </div>

                  {/* Description */}
                  {meeting.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{meeting.description}</p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    {meeting.start_url && (
                      <a href={meeting.start_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                        <Button className="w-full bg-green-600 hover:bg-green-100" size="sm">
                          <Video className="w-4 h-4 mr-2" />
                          Start
                        </Button>
                      </a>
                    )}
                    {meeting.join_url && (
                      <a href={meeting.join_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                        <Button variant="outline" className="w-full" size="sm">
                          <Video className="w-4 h-4 mr-2" />
                          Join
                        </Button>
                      </a>
                    )}
                    <Link href={`/teacher/schedule?edit=${meeting.meeting_id}`} className="flex-1">
                      <Button variant="outline" className="w-full" size="sm">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteMeeting(meeting.meeting_id, meeting.teacher_email)}
                      disabled={deleting === meeting.meeting_id}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 flex-1"
                    >
                      {deleting === meeting.meeting_id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="grid md:grid-cols-2 gap-4 mt-12">
          <Card className="border-l-4 border-l-green-600">
            <CardHeader>
              <CardTitle className="text-lg">✅ Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600 space-y-2">
              <p>✓ Create classes from the &quot;Create New Class&quot; button</p>
              <p>✓ Click &quot;Start Class&quot; to launch the Zoom meeting</p>
              <p>✓ Share the &quot;Join Meeting&quot; link with students</p>
              <p>✓ Monitor participant count in real-time</p>
              <p>✓ End class to mark as completed</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-600">
            <CardHeader>
              <CardTitle className="text-lg">🎯 Best Practices</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-600 space-y-2">
              <p>✓ Test audio/video before starting</p>
              <p>✓ Enable waiting room for security</p>
              <p>✓ Enable auto-recording for attendance</p>
              <p>✓ Set participant video preferences</p>
              <p>✓ Allow join before host for flexibility</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
