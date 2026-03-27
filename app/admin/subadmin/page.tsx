"use client"

import Link from "next/link"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Users,
  FolderOpen,
  Book,
  ClipboardList,
  UserPlus,
  FileCheck2
} from "lucide-react"

const dashboardItems = [
  {
    title: "Leads",
    description: "View and manage all leads",
    href: "/admin/subadmin/leads",
    icon: Users,
    color: "from-blue-500 to-blue-600",
    hoverColor: "hover:from-blue-600 hover:to-blue-700",
  },
  {
    title: "Resources",
    description: "Manage free resources and materials",
    href: "/admin/subadmin/resources",
    icon: FolderOpen,
    color: "from-green-500 to-green-600",
    hoverColor: "hover:from-green-600 hover:to-green-700",
  },
  {
    title: "Courses",
    description: "View and manage courses",
    href: "/admin/subadmin/courses",
    icon: Book,
    color: "from-purple-500 to-purple-600",
    hoverColor: "hover:from-purple-600 hover:to-purple-700",
  },
  // {
  //   title: "Assignments",
  //   description: "Check and manage assignments",
  //   href: "/admin/subadmin/assignments",
  //   icon: FileCheck2,
  //   color: "from-yellow-500 to-yellow-600",
  //   hoverColor: "hover:from-yellow-600 hover:to-yellow-700",
  // },
  // Assessment will be handled as a popup
  {
    title: "Assessment",
    description: "Create or manage assessments",
    href: "/admin/subadmin/assignment/create",
    icon: ClipboardList,
    color: "from-orange-400 to-orange-500",
    hoverColor: "hover:from-orange-500 hover:to-orange-600",
    isAssessment: true, // custom flag for conditional rendering
  },
  {
    title: "Assign Teacher Courses",
    description: "Assign courses to teachers",
    href: "/admin/subadmin/assign-teacher-courses",
    icon: UserPlus,
    color: "from-pink-500 to-pink-600",
    hoverColor: "hover:from-pink-600 hover:to-pink-700",
  },
  {
    title: "Student Enrolment",
    description: "Manage student enrollments",
    href: "/admin/subadmin/student-enrolment",
    icon: Users,
    color: "from-indigo-500 to-indigo-600",
    hoverColor: "hover:from-indigo-600 hover:to-indigo-700",
  },
]

// Popup options for Assessment
const assessmentOptions = [
  {
    label: "Manage Assessment",
    href: "/admin/subadmin/assignments",
  },
  {
    label: "Create Assessment",
    href: "/admin/subadmin/assignments/create",
  },
]

export default function SubAdminDashboard() {
  const [showAssessmentPopup, setShowAssessmentPopup] = useState(false)

  // Prevent scrolling when modal open
  if (typeof window !== "undefined") {
    if (showAssessmentPopup) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-700 rounded-xl p-6 border border-blue-200 dark:border-gray-600">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Welcome to SubAdmin Portal</h2>
        <p className="text-gray-600 dark:text-gray-400">
          Use the cards above to navigate to different sections. Each section allows you to manage specific aspects of the platform.
        </p>
      </div>
      {/* Dashboard Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
        {dashboardItems.map((item) => {
          const Icon = item.icon

          if (item.isAssessment) {
            return (
              <div key={item.title} className="relative">
                <button
                  type="button"
                  onClick={() => setShowAssessmentPopup(true)}
                  className="w-full"
                  aria-label="Assessment options"
                >
                  <Card className="group cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105 border-2 hover:border-orange-300 dark:hover:border-orange-600 bg-white dark:bg-gray-800">
                    <CardHeader className="pb-3">
                      <div className={`h-14 w-14 rounded-xl bg-gradient-to-br ${item.color} ${item.hoverColor} flex items-center justify-center mb-4 transition-all duration-200 group-hover:scale-110`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <CardTitle className="text-xl font-bold text-orange-700 dark:text-orange-400 group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-gray-600 dark:text-gray-400">
                        {item.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </button>
                {showAssessmentPopup && (
                  <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40"
                    onClick={() => setShowAssessmentPopup(false)}
                    style={{ minHeight: '100vh' }}
                  >
                    <div
                      className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl border-2 border-orange-300 dark:border-orange-600 px-8 py-6 min-w-[320px] max-w-xs w-full flex flex-col items-center"
                      onClick={e => e.stopPropagation()}
                      role="alertdialog"
                      aria-modal="true"
                      tabIndex={-1}
                    >
                      <div className="w-full flex justify-between items-center mb-4">
                        <span className="font-semibold text-lg text-orange-700 dark:text-orange-400">Assessment</span>
                        <button
                          className="px-2 py-0 text-gray-400 hover:text-orange-600 text-xl"
                          aria-label="Close assessment popup"
                          onClick={() => setShowAssessmentPopup(false)}
                          tabIndex={0}
                        >
                          &times;
                        </button>
                      </div>
                      <div className="flex flex-col gap-4 w-full">
                        {assessmentOptions.map((option) => (
                          <Link
                            key={option.href}
                            href={option.href}
                            onClick={() => setShowAssessmentPopup(false)}
                            className="w-full"
                          >
                            <button
                              type="button"
                              className="w-full py-2 px-4 rounded-lg bg-gradient-to-r from-orange-400 to-orange-500 text-white font-semibold text-base shadow hover:from-orange-500 hover:to-orange-600 transition-all"
                            >
                              {option.label}
                            </button>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          }

          return (
            <Link key={item.href} href={item.href}>
              <Card className="group cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105 border-2 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800">
                <CardHeader className="pb-3">
                  <div className={`h-14 w-14 rounded-xl bg-gradient-to-br ${item.color} ${item.hoverColor} flex items-center justify-center mb-4 transition-all duration-200 group-hover:scale-110`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {item.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600 dark:text-gray-400">
                    {item.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

