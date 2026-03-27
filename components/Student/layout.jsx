"use client"

import { ThemeProvider } from "@/components/Student/theme-provider"
import { Suspense, useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { isTokenExpired, clearAuthData, requiresAuth } from "@/utils/auth"
import "./../globals.css"

function AuthGuard({ children }) {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    // Check if route requires authentication
    if (!requiresAuth(pathname)) {
      return
    }

    // Only check token expiration here, not role
    // Role will be checked after profile is fetched in dashboard layouts
    const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
    if (!token || isTokenExpired(token)) {
      clearAuthData()
      router.push('/login')
      return
    }

    // Don't check role here - it will be checked after profile fetch
    // This prevents logout loops when role isn't in token yet
  }, [pathname, router])

  return <>{children}</>
}

export default function StudentLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
        <AuthGuard>
          {children}
        </AuthGuard>
      </ThemeProvider>
    </Suspense>
  )
}
