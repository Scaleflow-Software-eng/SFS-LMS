"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Users,
  BarChart2,
  Bell,
  LogOut,
  Sun,
  Moon,
  BookOpen,
  CreditCard,
  HelpCircle,
  Megaphone,
  UserCheck,
  UserPlus,
  FileText,
  FolderOpen,
  File,
  Target,
  Link2,
  Award,
  MessageCircle,
} from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"
import { useEffect, useState, useRef } from "react"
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
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard, exact: true },
  { name: "Manage Users", href: "/admin/dashboard/manageUsers", icon: Users },
  { name: "Enroll Student", href: "/admin/dashboard/enrollStudent", icon: UserPlus },
  { name: "Create Courses", href: "/admin/dashboard/createCourses", icon: BookOpen },
  { name: "Create Assignments", href: "/admin/dashboard/createAssessments", icon: FileText },
  { name: "Assign Teacher Courses", href: "/admin/dashboard/assignTeacherCourses", icon: Link2 },
  { name: "Create Free Resources", href: "/admin/dashboard/createFreeResource", icon: FolderOpen },
  { name: "Manage Zoom", href: "/admin/dashboard/manage-teachers", icon: Link2 },
  { name: "Leads", href: "/admin/dashboard/leadsPage", icon: Target },
  { name: "Teacher Applications", href: "/admin/dashboard/teacher-applications", icon: UserCheck },
  { name: "Reports & Analytics", href: "/admin/dashboard/reports", icon: BarChart2 },
  { name: "Payments & Subscription", href: "/admin/dashboard/Payment_Subscription", icon: CreditCard },
  { name: "Query", href: "/admin/dashboard/query", icon: HelpCircle },
  { name: "Generate Certificate", href: "/admin/dashboard/generateCertificate", icon: Award },
  { name: "Blogs", href: "/admin/dashboard/manage-blogs", icon: File },
  { name: "Marketing Tools", href: "/admin/dashboard/marketingTools", icon: Megaphone },
  { name: "Community", href: "/admin/dashboard/community", icon: MessageCircle },
]


export default function DashboardLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const authCheckedRef = useRef(false)

  // Run auth and profile fetch only once on mount so dashboard data loads reliably on first visit
  useEffect(() => {
    setMounted(true)
    if (authCheckedRef.current) return
    authCheckedRef.current = true
    let isRedirecting = false

    import('@/utils/auth').then(({ isTokenExpired, clearAuthData }) => {
      const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')

      if (!token || isTokenExpired(token)) {
        if (!isRedirecting) {
          isRedirecting = true
          clearAuthData()
          router.push('/login')
        }
        return
      }

      const fetchProfile = async () => {
        try {
          if (!token) {
            setProfile({ first_name: 'Admin', last_name: '', role: 'admin' })
            setLoading(false)
            return
          }
          const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/profile/me`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          })

          if (response.status === 401 || response.status === 403) {
            if (!isRedirecting) {
              isRedirecting = true
              clearAuthData()
              router.push('/login')
            }
            return
          }

          if (response.ok) {
            const data = await response.json()
            const userRole = data.profile?.role?.toLowerCase()

            if (userRole && userRole !== 'admin' && userRole !== 'super_admin') {
              if (!isRedirecting) {
                isRedirecting = true
                clearAuthData()
                router.push('/login')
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
            setProfile({ first_name: 'Admin', last_name: '', role: 'admin' })
          }
        } catch (error) {
          console.error('Error fetching profile:', error)
          setProfile({ first_name: 'Admin', last_name: '', role: 'admin' })
        } finally {
          setLoading(false)
        }
      }
      fetchProfile()
    })
  }, [router])

  const adminName = profile ? `${profile.first_name} ${profile.last_name || ""}`.trim() : "Admin"

  const isNavActive = (item) => {
    if (item.exact) return pathname === item.href
    return pathname === item.href || pathname.startsWith(item.href + "/")
  }

  const handleLogout = () => {
    import("@/utils/auth").then(({ clearAuthData }) => {
      clearAuthData()
      router.push("/login")
    })
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/80 dark:bg-gray-950">
        <Sidebar className="overflow-hidden border-none bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/70 dark:to-purple-900/80 data-[side=left]:border-r-0 data-[side=right]:border-l-0 data-[state=collapsed]:border-0">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-blue-200/80 bg-white/95 p-4 shadow-lg shadow-blue-200/50 backdrop-blur-sm transition-all duration-200 ease-out group-data-[state=collapsed]:pointer-events-none group-data-[state=collapsed]:translate-x-full group-data-[state=collapsed]:opacity-0 group-data-[state=collapsed]:w-0 dark:border-blue-900 dark:bg-gradient-to-br dark:from-blue-900/70 dark:to-purple-900/80 dark:shadow-blue-900/30">
            <SidebarHeader className="shrink-0 px-2 pb-4">
              <div className="flex items-center gap-3 rounded-xl bg-blue-50/80 px-4 py-3 dark:bg-blue-900/60">
                <Avatar className="h-11 w-11 shrink-0 border-2 border-blue-200 dark:border-blue-600">
                  <AvatarImage src={profile?.avatar_url} alt={adminName} />
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
                    {adminName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">{adminName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Administrator</p>
                </div>
              </div>
            </SidebarHeader>

            <SidebarContent className="px-2">
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5">
                    {navigation.map((item) => {
                      const isActive = isNavActive(item)
                      return (
                        <SidebarMenuItem key={item.name}>
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            className={cn(
                              "gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150",
                              isActive
                                ? "bg-indigo-50 font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-blue-900/50 dark:hover:text-white"
                            )}
                            tooltip={item.name}
                          >
                            <Link href={item.href}>
                              <item.icon
                                className={cn(
                                  "h-5 w-5 shrink-0 transition-colors",
                                  isActive ? "text-indigo-600 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400"
                                )}
                              />
                              <span className="truncate">{item.name}</span>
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

        <SidebarInset className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-blue-900 dark:bg-slate-900/90 md:px-6">
            <SidebarTrigger className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100" />
            <span className="font-semibold text-slate-900 dark:text-white md:text-lg">My Language Guru</span>

            <div className="ml-auto flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-blue-900/50 dark:hover:text-white"
                title="Notifications"
              >
                <Bell className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => mounted && setTheme(theme === "dark" ? "light" : "dark")}
                disabled={!mounted}
                className="h-9 w-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-blue-900/50 dark:hover:text-white"
                title={mounted ? (theme === "dark" ? "Light mode" : "Dark mode") : "Loading…"}
              >
                {mounted && theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="h-9 w-9 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
                title="Sign out"
              >
                <LogOut className="h-5 w-5" />
              </Button>
              <Avatar className="h-8 w-8 border border-blue-200 dark:border-blue-700">
                <AvatarImage src={profile?.avatar_url} alt={adminName} />
                <AvatarFallback className="bg-indigo-100 text-xs font-medium text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                  {adminName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-4 md:p-6">
            <div className="mx-auto max-w-full">{children}</div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
