"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  LayoutDashboard,
  BookCopy,
  FileText,
  Users,
  BarChart3,
  FileUp,
  Bell,
  Settings,
  HelpCircle,
  LogOut,
  Sun,
  Moon,
  BookOpen,
  GraduationCap,
  Video,
} from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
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

const navigation = [
    { href: "/teacher/dashboard",              icon: LayoutDashboard, name: "Dashboard"                },
    { href: "/teacher/dashboard/manage-course",icon: BookCopy,       name: "My Course"                },
    // { href: "/teacher/dashboard/my-class",   icon: GraduationCap,  name: "My Class"                 },
    { href: "/teacher/dashboard/assignments/", icon: FileText,       name: "Assignments & Grading"    },
    { href: "/teacher/dashboard/zoom_calls",   icon: Video,          name: "Zoom Meetings"            },
    { href: "/teacher/dashboard/enrolledstudents", icon: Users,      name: "Students"                 },
    // { href: "/teacher/dashboard/reports",      icon: BarChart3,      name: "Reports & Analytics"      },
    { href: "/teacher/dashboard/community",    icon: Users,          name: "Community"                },
    { href: "/teacher/dashboard/studentSubmission", icon: Users,     name: "Student Submissions"      },
    { href: "/teacher/dashboard/studentProgress",   icon: BarChart3, name: "Student Progress"         },
    { href: "/teacher/dashboard/resources",    icon: FileUp,         name: "Resources"                },
    // { href: "#",                              icon: Bell,           name: "Notifications"             },
    // { href: "/teacher/dashboard/profile", icon: Settings, name: "Profile & Settings" },
    // { href: "/teacher/dashboard/helpsupport", icon: HelpCircle, name: "Help & Support" },
];


export function DashboardLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [unreadMessageCount, setUnreadMessageCount] = useState(0)

  // Fetch unread message count
  const fetchUnreadMessageCount = async () => {
    try {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      if (!token) {
        setUnreadMessageCount(0)
        return
      }

      const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL
      const response = await fetch(`${API_BASE_URL}/doubt-chat/conversations?sort_by=recent`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        const conversations = data.conversations || data.data || []
        // Sum up all unread counts from conversations
        const totalUnread = conversations.reduce((sum, conv) => {
          return sum + (conv.unread_count || 0)
        }, 0)
        setUnreadMessageCount(totalUnread)
      }
    } catch (error) {
      console.error('Error fetching unread messages:', error)
      setUnreadMessageCount(0)
    }
  }

  useEffect(() => {
    setMounted(true)
    let isRedirecting = false // Flag to prevent multiple redirects

    // Import auth utilities dynamically
    import('@/utils/auth').then(({ isTokenExpired, clearAuthData }) => {
      // Fetch teacher profile
      const fetchProfile = async () => {
        try {
          // Get access token from localStorage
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
            
            // Verify user is a teacher - only redirect if we're CERTAIN they're not a teacher
            if (userRole && userRole !== 'teacher' && userRole !== 'admin' && userRole !== 'super_admin') {
              if (!isRedirecting) {
                isRedirecting = true
                clearAuthData()
                window.location.href = '/login'
              }
              return
            }
            
            // Store role in localStorage for future checks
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
            console.error('Failed to fetch profile:', response.statusText)
          }
        } catch (error) {
          console.error('Failed to fetch profile:', error)
        } finally {
          setLoading(false)
        }
      }

      fetchProfile()
    })

    // Fetch unread message count on mount
    fetchUnreadMessageCount()

    // Poll for unread messages every 30 seconds
    const interval = setInterval(() => {
      fetchUnreadMessageCount()
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const teacherName = profile ? `${profile.first_name} ${profile.last_name || ''}`.trim() : 'Teacher'

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Sidebar className="overflow-hidden border-none bg-transparent md:border-0 data-[side=left]:border-r-0 data-[side=right]:border-l-0 data-[state=collapsed]:border-0">
          <div className="flex h-full transform flex-col overflow-hidden rounded-3xl border-4 border-gray-200 bg-white p-6 shadow-xl shadow-gray-200/50 transition-all duration-200 ease-linear group-data-[state=collapsed]:pointer-events-none group-data-[state=collapsed]:border-0 group-data-[state=collapsed]:p-0 group-data-[state=collapsed]:shadow-none group-data-[state=collapsed]:opacity-0 group-data-[state=collapsed]:-translate-x-full dark:border-gray-700 dark:bg-gray-800 dark:shadow-gray-900/50">
            <SidebarHeader className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <span className="font-bold text-xl text-gray-900 dark:text-white">MyLanguageGuru</span>
            </div>
          </SidebarHeader>

          <SidebarContent>
            {/* User Profile */}
            <SidebarGroup >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl mb-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12 ring-2 ring-blue-200 dark:ring-blue-800">
                    {profile?.image_url ? (
                      <AvatarImage src={profile?.image_url} />
                    ) : (
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold">
                        {teacherName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{teacherName}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Teacher</p>
                  </div>
                </div>
              </div>
            </SidebarGroup>

            {/* Navigation */}
            <SidebarGroup >
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigation.map((item) => {
                    const isActive = pathname === item.href
                    return (
                      <SidebarMenuItem key={item.name}>
                        <SidebarMenuButton
                          asChild
                          isActive={isActive}
                          className={cn(
                            "gap-3 mx-2 rounded-xl transition-all duration-200",
                            isActive
                              ? "bg-white text-blue-700 shadow-md shadow-blue-100 border-2 border-blue-200 dark:bg-gray-700 dark:text-blue-400 dark:border-blue-600 dark:shadow-blue-900/30"
                              : "text-gray-700 hover:bg-gray-50 hover:text-blue-600 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-blue-400",
                          )}
                          tooltip={item.name}
                        >
                          <Link href={item.href}>
                            <item.icon className={cn(
                              "w-5 h-5 transition-colors",
                              isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-500 dark:text-gray-400"
                            )} />
                            <span className="font-medium">{item.name}</span>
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

        <SidebarInset className="flex-1 flex flex-col min-w-0">
          {/* Top bar */}
          <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm dark:bg-gray-900/95 dark:border-gray-700">
            <div className="flex items-center justify-between px-6 py-4">
              <SidebarTrigger className="text-gray-700 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors" />
              <h3 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {teacherName}!</h3>

              <div className="flex items-center gap-3 ml-auto">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => router.push('/teacher/dashboard/community')}
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-800 rounded-lg relative"
                  title="View community messages"
                >
                  <Bell className="w-5 h-5" />
                  {unreadMessageCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                      {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                    </span>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (mounted) {
                      setTheme(theme === "dark" ? "light" : "dark")
                    }
                  }}
                  disabled={!mounted}
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-800 rounded-lg"
                  title={mounted ? (theme === "dark" ? "Switch to light mode" : "Switch to dark mode") : "Loading theme..."}
                >
                  {mounted && theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </Button>
                {/* <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    // Clear all authentication tokens
                    localStorage.removeItem('access_token')
                    localStorage.removeItem('refresh_token')
                    localStorage.removeItem('authToken') // Legacy key
                    localStorage.removeItem('user_data')
                    localStorage.removeItem('userData') // Legacy key
                    
                    // Clear session storage
                    if (typeof window !== 'undefined') {
                      sessionStorage.removeItem('authToken')
                      sessionStorage.removeItem('access_token')
                      sessionStorage.removeItem('refresh_token')
                    }
                    
                    router.push('/login')
                  }}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg"
                >
                  <LogOut className="w-5 h-5" />
                </Button> */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="outline-none focus:outline-none">
                      <Avatar className="w-9 h-9 ring-2 ring-blue-200 dark:ring-blue-800 cursor-pointer hover:ring-blue-400 transition-all">
                        {profile?.image_url ? (
                          <AvatarImage src={profile?.image_url} />
                        ) : (
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold">
                            {teacherName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        )}
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{teacherName}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {profile?.email || 'Teacher'}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => router.push('/teacher/dashboard/helpsupport')}
                      className="cursor-pointer"
                    >
                      <HelpCircle className="mr-2 h-4 w-4" />
                      <span>Help & Support</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push('/teacher/dashboard/profile')}
                      className="cursor-pointer"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Profile & Settings</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => {
                        // Clear all authentication tokens
                        localStorage.removeItem('access_token')
                        localStorage.removeItem('refresh_token')
                        localStorage.removeItem('authToken') // Legacy key
                        localStorage.removeItem('user_data')
                        localStorage.removeItem('userData') // Legacy key
                        
                        // Clear session storage
                        if (typeof window !== 'undefined') {
                          sessionStorage.removeItem('authToken')
                          sessionStorage.removeItem('access_token')
                          sessionStorage.removeItem('refresh_token')
                        }
                        
                        router.push('/login')
                      }}
                      className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:text-red-400 dark:focus:bg-red-900/20"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Logout</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          <main className="flex-1 p-6 overflow-auto bg-gray-50/50 dark:bg-gray-900/50">
            <div className="max-w-full">{children}</div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
