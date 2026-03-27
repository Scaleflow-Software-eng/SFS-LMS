"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Video, X, AlertCircle } from "lucide-react";
import { joinZoomMeeting, getZoomToken } from "@/lib/zoom";

interface ZoomMeetingProps {
  meetingNumber?: string;
  onClose?: () => void;
}

export default function ZoomMeeting({ meetingNumber, onClose }: ZoomMeetingProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputMeetingNumber, setInputMeetingNumber] = useState(meetingNumber || "");
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isInMeeting, setIsInMeeting] = useState(false);

  // Load user info from localStorage on mount
  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    const storedEmail = localStorage.getItem("userEmail");
    if (storedName) setUserName(storedName);
    if (storedEmail) setUserEmail(storedEmail);
  }, []);

  const handleJoinMeeting = async () => {
    try {
      if (!inputMeetingNumber) {
        setError("Please enter a meeting number");
        return;
      }
      if (!userName) {
        setError("Please enter your name");
        return;
      }
      if (!userEmail) {
        setError("Please enter your email");
        return;
      }

      setLoading(true);
      setError(null);

      // Get Zoom token
      const token = await getZoomToken(inputMeetingNumber);

      // Join meeting
      await joinZoomMeeting({
        meetingNumber: inputMeetingNumber,
        userEmail,
        userName,
        zoomToken: token,
        leaveUrl: window.location.origin + "/teacher/dashboard",
      });

      setIsInMeeting(true);
    } catch (err) {
      console.error("Error joining meeting:", err);
      setError(err instanceof Error ? err.message : "Failed to join meeting");
    } finally {
      setLoading(false);
    }
  };

  if (isInMeeting) {
    return (
      <div className="w-full h-full bg-black rounded-lg overflow-hidden">
        <div id="meetingSDKElement" className="w-full h-full" />
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Video className="w-5 h-5" />
              Join Zoom Meeting
            </CardTitle>
            <CardDescription>Enter meeting details to join</CardDescription>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-600">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div>
          <label className="text-sm font-medium">Meeting Number</label>
          <Input
            type="text"
            placeholder="Enter meeting number"
            value={inputMeetingNumber}
            onChange={(e) => setInputMeetingNumber(e.target.value)}
            disabled={loading}
            className="mt-1"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Your Name</label>
          <Input
            type="text"
            placeholder="Enter your name"
            value={userName}
            onChange={(e) => {
              setUserName(e.target.value);
              localStorage.setItem("userName", e.target.value);
            }}
            disabled={loading}
            className="mt-1"
          />
        </div>

        <div>
          <label className="text-sm font-medium">Your Email</label>
          <Input
            type="email"
            placeholder="Enter your email"
            value={userEmail}
            onChange={(e) => {
              setUserEmail(e.target.value);
              localStorage.setItem("userEmail", e.target.value);
            }}
            disabled={loading}
            className="mt-1"
          />
        </div>

        <Button
          onClick={handleJoinMeeting}
          disabled={loading}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Joining...
            </>
          ) : (
            <>
              <Video className="w-4 h-4 mr-2" />
              Join Meeting
            </>
          )}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          Make sure your camera and microphone are ready before joining
        </p>
      </CardContent>
    </Card>
  );
}
