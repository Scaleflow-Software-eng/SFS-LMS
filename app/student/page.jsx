"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function StudentHomePage() {
  const router = useRouter()

  useEffect(() => {
    // Check for preferred learning mode in localStorage
    const preferredMode = localStorage.getItem("preferred_learning_mode")
    const dashboardMode = localStorage.getItem("dashboardMode")

    // Determine which dashboard to redirect to
    const mode = preferredMode || dashboardMode

    if (mode === "live") {
      router.push("/student/dashboard/live")
    } else if (mode === "self-paced") {
      router.push("/student/dashboard/home")
    } else {
      router.push("/student/learning-style")
    }
  }, [router])

  // Show loading state while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Redirecting...</p>
      </div>
    </div>
  )
}
