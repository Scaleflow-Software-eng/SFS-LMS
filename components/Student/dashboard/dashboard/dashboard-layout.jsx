"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Home,
  BookOpen,
  FileText,
  BarChart3,
  Users,
  Video,
  Library,
  Bell,
  User,
  HelpCircle,
  LogOut,
  Sun,
  Moon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { useEffect, useState, useMemo } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

const baseNavigationForSelfPaced = [
  { name: "Dashboard", href: "/student/dashboard/home", icon: Home },
  { name: "My Courses", href: "/student/dashboard/myCourse?mode=self-paced", icon: BookOpen },
  { name: "Assessments", href: "/student/dashboard/assignment?mode=self-paced", icon: FileText },
  // { name: "Reports", href: "/student/dashboard/reports?mode=self-paced", icon: BarChart3 },
  { name: "Community", href: "/student/dashboard/community?mode=self-paced", icon: Users },
  { name: "Resources", href: "/student/dashboard/resources?mode=self-paced", icon: Library },
  // { name: "Notifications", href: "/student/dashboard/notifications?mode=self-paced", icon: Bell },
  { name: "Profile & Settings", href: "/student/dashboard/profile?mode=self-paced", icon: User },
  { name: "Help & Support", href: "/student/dashboard/support?mode=self-paced", icon: HelpCircle },
]

const baseNavigationForLive = [
  { name: "Dashboard", href: "/student/dashboard/live", icon: Home },
  // { name: "My Courses", href: "/student/dashboard/myCourse?mode=live", icon: BookOpen },
  { name: "Live Classes", href: "/student/dashboard/live/classes", icon: Video },
  { name: "Assignments", href: "/student/dashboard/assignment?mode=live", icon: FileText },
  // { name: "Reports", href: "/student/dashboard/reports?mode=live", icon: BarChart3 },
  { name: "Recordings", href: "/student/live-classes/dashboard/recordings?mode=live", icon: Video },
  { name: "Community", href: "/student/dashboard/community?mode=live", icon: Users },
  { name: "Resources", href: "/student/dashboard/resources?mode=live", icon: Library },
  // { name: "Notifications", href: "/student/dashboard/notifications?mode=live", icon: Bell },
  { name: "Profile & Settings", href: "/student/dashboard/profile?mode=live", icon: User },
  { name: "Help & Support", href: "/student/dashboard/support?mode=live", icon: HelpCircle },
]


export function DashboardLayout({ children, mode = "self-paced" }) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Initialize with prop or default - don't read from localStorage during SSR
  const [dashboardMode, setDashboardMode] = useState(() => {
    // During SSR, always use the prop or default to ensure hydration match
    // We'll update from localStorage after mount
    return mode || "self-paced"
  })

  // Memoize navigation to ensure it updates when dashboardMode changes
  const navigation = useMemo(() => {
    // Use the appropriate base navigation based on mode
    if (dashboardMode === "live") {
      return baseNavigationForLive
    } else {
      return baseNavigationForSelfPaced
    }
  }, [dashboardMode])

  useEffect(() => {
    setMounted(true)
    
    // Initialize dashboard mode from localStorage after mount to prevent hydration mismatch
    if (typeof window !== 'undefined') {
      const storedMode = localStorage.getItem('dashboardMode')
      if (storedMode === "live" || storedMode === "self-paced") {
        setDashboardMode(storedMode)
      }
    }
    
    let isRedirecting = false // Flag to prevent multiple redirects

    // Import auth utilities dynamically
    import('@/utils/auth').then(({ isTokenExpired, clearAuthData }) => {
      const fetchProfile = async () => {
        try {
          const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
          
          // Check token expiration
          if (!token || isTokenExpired(token)) {
            if (!isRedirecting) {
              isRedirecting = true
              clearAuthData()
              window.location.href = '/login'
            }
            return
          }

          const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profile/me`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          })
          
          // Handle unauthorized/forbidden responses
          if (response.status === 401 || response.status === 403) {
            if (!isRedirecting) {
              isRedirecting = true
              clearAuthData()
              window.location.href = '/login'
            }
            return
          }
          
          if (response.ok) {
            const data = await response.json()
            const userRole = data.profile?.role?.toLowerCase()
            
            // Verify user is a student - only redirect if we're CERTAIN they're not a student
            if (userRole && userRole !== 'student' && userRole !== 'admin' && userRole !== 'super_admin') {
              if (!isRedirecting) {
                isRedirecting = true
                clearAuthData()
                window.location.href = '/login'
              }
              return
            }
                        if (userRole) {
              try {
                const userData = localStorage.getItem('user_data')
                if (userData) {
                  const user = JSON.parse(userData)
                  user.role = userRole
                  localStorage.setItem('user_data', JSON.stringify(user))
                } else {
                  localStorage.setItem('user_data', JSON.stringify({ role: userRole }))
                }
              } catch (e) {
                console.error('Error storing user role:', e)
              }
            }
            
            setProfile(data.profile)
          } else {
            setProfile({
              first_name: 'Not Found',
              last_name: '',
              role: 'student'
            })
          }
        } catch (error) {
          console.error('Error fetching profile:', error)
          setProfile({
            first_name: 'Not Found',
            last_name: '',
            role: 'student'
          })
        } finally {
          setLoading(false)
        }
      }
      fetchProfile()
    })
  }, [])

  // Update dashboard mode when pathname, searchParams, or mode prop changes
  useEffect(() => {
    let newMode = null

    // First check search params (highest priority for explicit mode changes)
    const searchMode = searchParams?.get("mode")
    if (searchMode === "live" || searchMode === "self-paced") {
      newMode = searchMode
    }
    // Then check prop (when component explicitly sets mode)
    else if (mode === "live" || mode === "self-paced") {
      newMode = mode
    }
    // Then detect from pathname (when on dashboard pages)
    else if (pathname) {
      if (pathname.includes('/dashboard/live') || pathname.includes('/live-classes/dashboard')) {
        newMode = 'live'
      } else if (pathname.includes('/dashboard/home') || pathname.includes('/self-paced/dashboard')) {
        newMode = 'self-paced'
      }
      // Also check search params in URL for mode
      else if (pathname.includes('/dashboard/') && typeof window !== 'undefined') {
        try {
          const urlParams = new URLSearchParams(window.location.search)
          const urlMode = urlParams.get('mode')
          if (urlMode === 'live' || urlMode === 'self-paced') {
            newMode = urlMode
          }
        } catch (e) {
          // Ignore errors if window.location is not available
        }
      }
    }

    // If we found a mode from pathname/searchParams/prop, use it and store it
    if (newMode) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('dashboardMode', newMode)
      }
      setDashboardMode(newMode)
    } else {
      // For pages that don't have mode in pathname (like myCourse, assignment, etc.)
      // Always use localStorage to preserve the last known mode
      if (typeof window !== 'undefined') {
        const storedMode = localStorage.getItem('dashboardMode')
        if (storedMode === "live" || storedMode === "self-paced") {
          setDashboardMode(storedMode)
        } else {
          // If no stored mode exists, use prop or default
          const defaultMode = mode || "self-paced"
          localStorage.setItem('dashboardMode', defaultMode)
          setDashboardMode(defaultMode)
        }
      }
    }
  }, [pathname, searchParams, mode])

  const studentName = profile ? `${profile.first_name} ${profile.last_name || ''}`.trim() : 'Student'

  const handleLogout = () => {
    // Clear all authentication tokens
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('authToken') // Legacy key, remove for compatibility
    localStorage.removeItem('user_data')
    localStorage.removeItem('userData') // Legacy key, remove for compatibility
    
    // Clear session storage
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('authToken')
      sessionStorage.removeItem('access_token')
      sessionStorage.removeItem('refresh_token')
    }
    
    // Clear dashboard mode preference (optional - you might want to keep this)
    // localStorage.removeItem('dashboardMode')
    
    // Redirect to login
    router.push('/login')
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full overflow-hidden bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20">
        <Sidebar className="overflow-hidden border-none bg-transparent md:border-0 data-[side=left]:border-r-0 data-[side=right]:border-l-0 data-[state=collapsed]:border-0">
          <div className="flex h-full transform flex-col overflow-hidden rounded-3xl border-8 border-white bg-pink-50 p-6 shadow-xl shadow-purple-200/40 transition-all duration-200 ease-linear group-data-[state=collapsed]:pointer-events-none group-data-[state=collapsed]:border-0 group-data-[state=collapsed]:p-0 group-data-[state=collapsed]:shadow-none group-data-[state=collapsed]:opacity-0 group-data-[state=collapsed]:-translate-x-full dark:border-gray-700 dark:bg-gray-900 dark:shadow-none">
            <SidebarHeader className="border-b border-purple-200/50 p-0 pb-6 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-purple-600 to-blue-600">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-gray-900 dark:text-white">My Language Guru</span>
              </div>
            </SidebarHeader>

            <SidebarContent className="flex-1 overflow-x-hidden overflow-y-auto px-0">
              <SidebarGroup>
                <div className="border-b border-purple-200/50 p-6 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                    {/* <Avatar className="h-12 w-12">
                      <AvatarImage src={profile?.image_url} />
                      <AvatarFallback className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                      {profile?.first_name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar> */}
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{studentName}</p>
                      <p className="text-sm capitalize text-gray-600 dark:text-gray-400">
                        {dashboardMode === "live" ? "Live Class" : "Self-Paced"} Learner
                      </p>
                    </div>
                  </div>
                </div>
              </SidebarGroup>
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navigation.map((item) => {
                      // Get base href without query params
                      const baseHref = item.href.split('?')[0]
                      const pathSegment = baseHref.split('/').pop() // Get last segment (e.g., "myCourse", "assignment")
                      
                      // Helper function to check if pathname matches route patterns
                      const matchesRoute = (patterns) => {
                        if (!pathname) return false
                        return patterns.some(pattern => pathname.includes(pattern))
                      }
                      
                      // Improved active state detection
                      let isActive = false
                      
                      // Exact match or starts with base href
                      if (pathname === item.href || pathname === baseHref || pathname?.startsWith(baseHref)) {
                        isActive = true
                      }
                      // Dashboard home page detection
                      else if (item.name === "Dashboard") {
                        if (dashboardMode === "live") {
                          isActive = matchesRoute(["/student/dashboard/live", "/live-classes/dashboard/home", "/live-classes/dashboard/live"])
                        } else {
                          isActive = matchesRoute(["/student/dashboard/home", "/self-paced/dashboard/home"])
                        }
                      }
                      // My Courses detection
                      else if (item.name === "My Courses") {
                        isActive = matchesRoute([
                          "/dashboard/myCourse",
                          "/live-classes/dashboard/myCourse",
                          "/self-paced/dashboard/myCourse"
                        ])
                      }
                      // Live Classes specific detection
                      else if (item.name === "Live Classes") {
                        isActive = matchesRoute([
                          "/dashboard/live/classes",
                          "/live-classes/dashboard/live/classes"
                        ])
                      }
                      // Other pages - check for path segment in various route patterns
                      else if (pathSegment) {
                        const patterns = [
                          `/dashboard/${pathSegment}`,
                          `/live-classes/dashboard/${pathSegment}`,
                          `/self-paced/dashboard/${pathSegment}`
                        ]
                        isActive = matchesRoute(patterns)
                      }
                      return (
                        <SidebarMenuItem key={item.name}>
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            className={cn(
                              "mx-2 gap-3 rounded-lg",
                              isActive
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                                : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800",
                            )}
                            tooltip={item.name}
                          >
                            <Link href={item.href}>
                              <item.icon className="h-5 w-5" />
                              <span>{item.name}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

          </div>
        </Sidebar>

        <SidebarInset className="flex-1 min-w-0 flex flex-col">
          <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-purple-200/50 dark:bg-gray-900/90 dark:border-gray-700">
            <div className="flex items-center justify-between px-6 py-4">
              <SidebarTrigger className="text-gray-600 dark:text-gray-300" />

              <div className="flex items-center gap-4 ml-auto">
                <Button variant="ghost" size="sm" className="text-gray-600 dark:text-gray-300">
                  <Bell className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  disabled={!mounted}
                  className="text-gray-600 dark:text-gray-300"
                >
                  {mounted && theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
                <Avatar className="w-8 h-8">
                  <AvatarImage src={profile?.image_url} />
                  <AvatarFallback className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                    {profile?.first_name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>

          <main className="flex-1 p-6 overflow-auto">
            <div className="max-w-full">{children}</div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
