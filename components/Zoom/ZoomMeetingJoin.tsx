





"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Video, X, AlertCircle, Copy, Check } from "lucide-react";
import { getZoomToken, joinZoomMeeting } from "@/lib/zoom";
import { trackMeetingJoin, trackMeetingLeave } from "@/lib/meeting-tracking";

interface ZoomMeetingProps {
  meetingNumber: string;
  meetingTitle?: string;
  meetingId?: string;
  meetingSessionId?: string;
  onClose?: () => void;
}

export default function ZoomMeetingJoin({ 
  meetingNumber, 
  meetingTitle, 
  meetingId,
  meetingSessionId,
  onClose 
}: ZoomMeetingProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isInMeeting, setIsInMeeting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [joinTime, setJoinTime] = useState<string | null>(null);
  const meetingContainerRef = useRef<HTMLDivElement>(null);

  // Cleanup and client detection
  useEffect(() => {
    setIsClient(true);
    return () => {
      // Clean up Zoom token on unmount
      if (typeof window !== "undefined") {
        (window as any).__zoomToken = null;
      }
    };
  }, []);

  // Track meeting leave when component unmounts
  useEffect(() => {
    return () => {
      if (joinTime && meetingId) {
        const studentId = localStorage.getItem("userId") || localStorage.getItem("user_id") || "";
        trackMeetingLeave(
          meetingId,
          meetingSessionId || null,
          studentId,
          userEmail,
          joinTime
        ).catch(err => console.error("Failed to track leave:", err));
      }
    };
  }, [joinTime, meetingId, meetingSessionId, userEmail]);

  // Load user info from localStorage (only on client)
  useEffect(() => {
    if (!isClient) return;
    
    const storedName = localStorage.getItem("userName");
    const storedEmail = localStorage.getItem("userEmail");
    if (storedName) setUserName(storedName);
    if (storedEmail) setUserEmail(storedEmail);
  }, [isClient]);

  // Join meeting with retry logic when isInMeeting becomes true
  useEffect(() => {
    if (!isInMeeting || !isClient) return;

    const attemptJoin = async () => {
      try {
        setIsInitializing(true);
        console.log("⏳ Attempting to join meeting...");
        
        // Wait for DOM to be ready and component to be fully mounted
        await new Promise(resolve => setTimeout(resolve, 300));

        // Check if element exists using ref
        if (!meetingContainerRef.current) {
          throw new Error("Meeting container not ready. Please try again.");
        }

        console.log("✅ Meeting container ready, initializing Zoom SDK...");

        // Call joinZoomMeeting with proper error handling
        try {
          await joinZoomMeeting({
            meetingNumber,
            userEmail,
            userName,
            zoomToken: (window as any).__zoomToken || "",
            leaveUrl: window.location.origin + "/student/live-classes",
          });
          console.log("✅ Successfully joined Zoom meeting");
          
          // Track meeting join after successful join
          if (meetingId) {
            const studentId = localStorage.getItem("userId") || localStorage.getItem("user_id") || "";
            const joinTimeStr = new Date().toISOString();
            setJoinTime(joinTimeStr);
            
            trackMeetingJoin(
              meetingId,
              meetingSessionId || null,
              studentId,
              userEmail,
              userName
            ).catch(err => console.error("Failed to track join:", err));
          }
          
          setIsInitializing(false);
        } catch (joinError) {
          console.error("❌ Join error:", joinError);
          throw joinError;
        }
      } catch (err) {
        console.error("❌ Error in join attempt:", err);
        setError(err instanceof Error ? err.message : "Failed to join meeting");
        setIsInitializing(false);
        setIsInMeeting(false);
      }
    };

    attemptJoin();
  }, [isInMeeting, isClient, meetingNumber, userEmail, userName, meetingId, meetingSessionId]);

  const handleJoinMeeting = async () => {
    try {
      if (!userName.trim()) {
        setError("Please enter your name");
        return;
      }
      if (!userEmail.trim()) {
        setError("Please enter your email");
        return;
      }

      // Validate meeting number
      const normalizedMeetingNumber = String(meetingNumber).trim();
      if (!normalizedMeetingNumber) {
        setError("Invalid meeting number");
        return;
      }

      setLoading(true);
      setError(null);

      console.log("🔍 Getting Zoom token for meeting:", normalizedMeetingNumber);

      // STEP 1: Get JWT token from /api/zoom/generate-token
      const token = await getZoomToken(normalizedMeetingNumber);
      console.log("✅ Got JWT Token");

      // STEP 2: Store token globally for use in useEffect
      (window as any).__zoomToken = token;

      // STEP 3: Trigger meeting UI render
      setIsInMeeting(true);
      setLoading(false);
    } catch (err) {
      console.error("❌ Error preparing to join meeting:", err);
      setError(err instanceof Error ? err.message : "Failed to join meeting. Please try again.");
      setLoading(false);
    }
  };

  const copyMeetingNumber = () => {
    navigator.clipboard.writeText(meetingNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // STEP 3: Meeting UI - Zoom embedded in this div
  if (isInMeeting) {
    return (
      <div className="w-full h-full bg-black rounded-lg overflow-hidden flex flex-col">
        {/* Error handling */}
        {error && (
          <div className="p-4 bg-red-100 border-b border-red-300">
            <div className="flex items-center justify-between">
              <span className="text-red-700 text-sm">❌ {error}</span>
              <button
                onClick={() => {
                  setIsInMeeting(false);
                  setError(null);
                  setIsInitializing(false);
                  (window as any).__zoomToken = null;
                }}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                Go Back
              </button>
            </div>
          </div>
        )}

        {/* Loading indicator while initializing */}
        {isInitializing && !error && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 rounded-lg">
            <Loader2 className="w-12 h-12 animate-spin text-blue-500 mb-4" />
            <p className="text-white text-lg font-semibold">Initializing Zoom Meeting...</p>
            <p className="text-gray-300 text-sm mt-2">Please wait, this may take a moment</p>
          </div>
        )}
        
        {/* Meeting SDK Element - Only render on client */}
        {isClient && (
          <div 
            ref={meetingContainerRef}
            id="meetingSDKElement" 
            className="w-full flex-1"
            style={{ minHeight: "600px" }}
          />
        )}
      </div>
    );
  }

  // SSR fallback
  if (!isClient) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-muted-foreground">Loading meeting interface...</p>
        </CardContent>
      </Card>
    );
  }

  // STEP 1 & 2: Join form UI
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Video className="w-5 h-5 text-blue-600" />
              Join Live Class
            </CardTitle>
            {meetingTitle && (
              <CardDescription className="mt-1">{meetingTitle}</CardDescription>
            )}
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Error Alert */}
        {error && (
          <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-700">{error}</div>
          </div>
        )}

        {/* Meeting Number Display */}
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-xs font-medium text-blue-600 mb-1">Meeting ID</p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-lg font-mono font-bold text-blue-900">{meetingNumber}</p>
            <button
              onClick={copyMeetingNumber}
              className="p-2 hover:bg-blue-100 rounded transition"
              title="Copy meeting ID"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-600" />
              ) : (
                <Copy className="w-4 h-4 text-blue-600" />
              )}
            </button>
          </div>
        </div>

        {/* Name Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Your Name
          </label>
          <Input
            type="text"
            placeholder="e.g., Raj Kumar"
            value={userName}
            onChange={(e) => {
              setUserName(e.target.value);
              localStorage.setItem("userName", e.target.value);
            }}
            disabled={loading}
            className="w-full"
          />
        </div>

        {/* Email Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Your Email
          </label>
          <Input
            type="email"
            placeholder="e.g., raj@example.com"
            value={userEmail}
            onChange={(e) => {
              setUserEmail(e.target.value);
              localStorage.setItem("userEmail", e.target.value);
            }}
            disabled={loading}
            className="w-full"
          />
        </div>

        {/* Join Button */}
        <Button
          onClick={handleJoinMeeting}
          disabled={loading}
          className="w-full h-11 text-base font-medium"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Joining Meeting...
            </>
          ) : (
            <>
              <Video className="w-4 h-4 mr-2" />
              Join Meeting Now
            </>
          )}
        </Button>

        {/* Info Text */}
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 leading-relaxed">
            ✓ Make sure your camera and microphone are enabled<br/>
            ✓ You&apos;ll need stable internet connection<br/>
            ✓ Name and email will be saved for next time
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
