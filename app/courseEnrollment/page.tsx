"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";

function CourseEnrollmentContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Get course details from query params
  const courseId = searchParams.get("courseId");
  const courseName = searchParams.get("courseName");
  const price = searchParams.get("price");

  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [error, setError] = useState("");

  // Check authentication and redirect if needed
  useEffect(() => {
    const checkAuth = () => {
      const accessToken = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      
      if (!accessToken) {
        // User not logged in - redirect to login with return URL
        const returnUrl = `/courseEnrollment?courseId=${courseId}&courseName=${encodeURIComponent(courseName || "")}&price=${price || ""}`;
        router.push(`/login?redirect=${encodeURIComponent(returnUrl)}`);
        return;
      }

      // User is authenticated - redirect to single enrollment page
      if (courseId) {
        router.push(`/student/enrollnow?courseId=${courseId}`);
      } else {
        setError("Course ID is missing. Please select a course.");
        setCheckingAuth(false);
      }
    };

    if (courseId) {
      checkAuth();
    } else {
      setCheckingAuth(false);
    }
  }, [courseId, courseName, price, router]);

  // Show loading state while checking authentication
  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto" />
          <p className="text-gray-600">Redirecting to enrollment page...</p>
        </div>
      </div>
    );
  }

  // If no course is specified, show error
  if (!courseId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="max-w-md mx-auto bg-white shadow-lg rounded-xl p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Course Not Found</h1>
          <p className="text-gray-600 mb-6">No course information provided. Please go back and select a course.</p>
          <button
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-semibold"
            onClick={() => router.push("/shop")}
          >
            Browse Courses
          </button>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="max-w-md mx-auto bg-white shadow-lg rounded-xl p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-semibold"
            onClick={() => router.push("/shop")}
          >
            Go Back to Shop
          </button>
        </div>
      </div>
    );
  }

  // This should not be reached, but just in case
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto mb-4" />
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}

export default function CourseEnrollmentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <CourseEnrollmentContent />
    </Suspense>
  );
}
