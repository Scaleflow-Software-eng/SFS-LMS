"use client"

import { useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export default function PaymentPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const courseId = searchParams.get('courseId')

  // Redirect to single enrollment page
  useEffect(() => {
    if (courseId) {
      router.replace(`/student/enrollnow?courseId=${courseId}`)
    } else {
      router.replace('/student/live-classes/dashboard/myCourse')
    }
  }, [courseId, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="text-center space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-emerald-600 mx-auto" />
        <p className="text-gray-600">Redirecting to enrollment page...</p>
      </div>
    </div>
  )
}
