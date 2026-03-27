"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  Users,
  Book,
  FileText,
  FolderOpen,
  UserPlus,
  ClipboardList,
  LogOut,
  Sun,
  Moon,
  Star,
  Bell,
  CircleDollarSign,
  PencilIcon,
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
   { name: "Dashboard", href: "/admin/subadmin", icon: LayoutDashboard },
  // { name: "Leads", href: "/admin/subadmin/leads", icon: Users },
  // { name: "Resources", href: "/admin/subadmin/resources", icon: FolderOpen },
  // { name: "Courses", href: "/admin/subadmin/courses", icon: Book },
  // { name: "Assessment", href: "/admin/subadmin/assessment", icon: ClipboardList },
  // { name: "Assign Teacher Courses", href: "/admin/subadmin/assign-teacher-courses", icon: UserPlus },
  // { name: "Student Enrolment", href: "/admin/subadmin/student-enrolment", icon: Users },
  { name: "Student Records", href: "/admin/subadmin/generateCertificate", icon: FileText },
  { name: "Blogs", href: "/admin/subadmin/manage-blogs", icon: PencilIcon},
  { name: "Meta ads/ Pixels", href: "/admin/subadmin/meta-ads-management", icon: CircleDollarSign},
    { name: "Meta ads/ Pixels", href: "/admin/subadmin/manage-teachers", icon: Users},
  { name: "Success Stories", href: "/admin/subadmin/successstories", icon: Star },
  { name: "Admin Guide", href: "/admin/subadmin/guide", icon:Book},
]

export default function SubAdminLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setMounted(true)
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
            setProfile({
              first_name: 'SubAdmin',
              last_name: '',
              role: 'subadmin'
            })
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
            
            // Verify user is subadmin
            if (userRole && userRole !== 'subadmin' && userRole !== 'admin' && userRole !== 'super_admin') {
              if (!isRedirecting) {
                isRedirecting = true
                clearAuthData()
                router.push('/login')
              }
              return
            }
            
            setProfile(data.profile)
          } else {
            setProfile({
              first_name: 'SubAdmin',
              last_name: '',
              role: 'subadmin'
            })
          }
        } catch (error) {
          console.error('Error fetching profile:', error)
          setProfile({
            first_name: 'SubAdmin',
            last_name: '',
            role: 'subadmin'
          })
        } finally {
          setLoading(false)
        }
      }
      fetchProfile()
    })
  }, [pathname, router])

  const subAdminName = profile ? `${profile.first_name} ${profile.last_name || ''}`.trim() : 'SubAdmin'

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <Sidebar className="overflow-hidden border-none bg-transparent md:border-0 data-[side=left]:border-r-0 data-[side=right]:border-l-0 data-[state=collapsed]:border-0">
          <div className="flex h-full transform flex-col overflow-hidden rounded-3xl border-4 border-gray-200 bg-pink-50 p-6 shadow-xl shadow-gray-200/50 transition-all duration-200 ease-linear group-data-[state=collapsed]:pointer-events-none group-data-[state=collapsed]:border-0 group-data-[state=collapsed]:p-0 group-data-[state=collapsed]:shadow-none group-data-[state=collapsed]:opacity-0 group-data-[state=collapsed]:-translate-x-full dark:border-gray-700 dark:bg-gray-800 dark:shadow-gray-900/50">
            <SidebarHeader className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <span className="font-bold text-xl text-gray-900 dark:text-white">SubAdmin</span>
              </div>
            </SidebarHeader>

            <SidebarContent>
              {/* User Profile */}
              <SidebarGroup>
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12 ring-2 ring-blue-200 dark:ring-blue-800">
                      <AvatarImage src="https://placehold.co/40x40/E2E8F0/4A5568?text=SA" />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold">
                        {subAdminName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{subAdminName}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Sub Administrator</p>
                    </div>
                  </div>
                </div>
              </SidebarGroup>

              <SidebarGroup>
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
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-4">
            <div className="flex items-center justify-between gap-4">
              {/* Back button with dashboard and subpages names just attached */}
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/admin/subadmin')}
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-800 rounded-lg"
                >
                  <LayoutDashboard className="w-5 h-5 mr-2" />
                  Dashboard
                </Button>
                {/* Show names only if path is not exactly /admin/subadmin */}
                {pathname !== "/admin/subadmin" && (
                  <>
                    <span className="mx-1 text-gray-400 dark:text-gray-500">/</span>
                    <span className="capitalize font-semibold text-blue-600 dark:text-blue-400">
                      {
                        (() => {
                          const parts = pathname.split("/").filter(Boolean)
                          const subadminIndex = parts.indexOf("subadmin")
                          if (subadminIndex !== -1 && parts.length > subadminIndex + 1) {
                            return parts.slice(subadminIndex + 1).join("/")
                          }
                          return null
                        })()
                      }
                    </span>
                  </>
                )}
              </div>

              {/* Breadcrumb navigation removed per concise rewrite; names are now just attached after Dashboard */}

              {/* Icons on the right including notifications and ticket */}
              <div className="flex items-center gap-3">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-800 rounded-lg"
                >
                  <Bell className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  // onClick={() => router.push('/admin/subadmin/tickets')}
                  className="text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-gray-800 rounded-lg"
                  // title="Check Tickets"
                  // disabled
                  // className="text-gray-400 cursor-not-allowed bg-gray-100 dark:bg-gray-900/30 rounded-lg"
                  title="Under construction"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-4a2 2 0 012-2h2a2 2 0 012 2v4" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 7v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2V5a3 3 0 116 0v0h2a2 2 0 012 2z" />
                  </svg>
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
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/login')}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20 rounded-lg"
                >
                  <LogOut className="w-5 h-5" />
                </Button>
                <Avatar className="w-9 h-9 ring-2 ring-blue-200 dark:ring-blue-800">
                  <AvatarImage src="https://placehold.co/40x40/E2E8F0/4A5568?text=SA" />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold">
                    {subAdminName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
          <main className="flex-1 p-5 overflow-hidden bg-gray-50/50 dark:bg-gray-900/50 flex flex-col items-stretch">
            <div className="max-w-full w-full">{children}</div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}

