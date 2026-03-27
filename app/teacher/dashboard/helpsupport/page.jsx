"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import {
  HelpCircle,
  MessageCircle,
  Phone,
  Mail,
  Search,
  Send,
  BookOpen,
  Video,
  FileText,
  ExternalLink,
  Loader2,
  AlertCircle,
  CheckCircle,
  Eye,
  User,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
// import TeacherGuide from "@/userguide/teacherguide"

// ---- Fix module import error ----
// The error is due to case sensitivity and wrong file extension in paths.
// Update to relative import with correct file and casing (it is `teacherGuide.tsx`).
// const TeacherGuide = dynamic(() => import("@/userguide/teacherguide"), { ssr: false })
const faqs = [
  {
    id: 1,
    question: "How do I create an assignment?",
    answer:
      "Go to the 'Assignments & Grading' section using the sidebar. Click the 'Create Assignment' button, fill out the required details, and save the assignment.",
    category: "Assignments",
  },
  {
    id: 2,
    question: "I cannot see my courses. What should I do?",
    answer:
      "Make sure you are enrolled as a teacher for the relevant course. If the problem persists, try refreshing the page or contacting support.",
    category: "Courses",
  },
  {
    id: 3,
    question: "How can I edit or delete an assignment?",
    answer:
      "Navigate to the 'Assignments & Grading' page, find the assignment you wish to modify, and use the edit or delete options available.",
    category: "Assignments",
  },
  {
    id: 4,
    question: "Where can I see student submissions?",
    answer:
      "Go to 'Assignments & Grading', click on the assignment, and you will find student submissions and grading options there.",
    category: "Grading",
  },
  {
    id: 5,
    question: "How do I manage my class schedule?",
    answer:
      "Visit the 'My Class' section to view and manage your class schedule, student attendance, and upcoming lessons.",
    category: "Classes",
  },
]

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const resources = [
  {
    title: "Teacher Guide",
    description: "Complete guide for teachers",
    type: "Guide", // Changed to Guide for correct modal logic
    icon: FileText,
    url: "#",
  },
  {
    title: "Video Tutorials",
    description: "Step-by-step video guides",
    type: "Video",
    icon: Video,
    url: "#",
  },
  {
    title: "Platform Manual",
    description: "Comprehensive platform documentation",
    type: "Web",
    icon: BookOpen,
    url: "#",
  },
]

export default function TeacherHelpSupport() {
  const [searchQuery, setSearchQuery] = useState("")
  const [ticketForm, setTicketForm] = useState({
    subject: "",
    category: "",
    priority: "medium",
    description: "",
  })
  const [tickets, setTickets] = useState([])
  const [loadingTickets, setLoadingTickets] = useState(false)
  const [submittingTicket, setSubmittingTicket] = useState(false)
  const [ticketError, setTicketError] = useState("")
  const [ticketSuccess, setTicketSuccess] = useState("")
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [showTicketModal, setShowTicketModal] = useState(false)
  const [statusFilter, setStatusFilter] = useState("all")

  // For Teacher Guide modal in Resources
  const [showTeacherGuide, setShowTeacherGuide] = useState(false)

  useEffect(() => {
    fetchTickets()
    // eslint-disable-next-line
  }, [statusFilter])

  const fetchTickets = async () => {
    try {
      setLoadingTickets(true)
      setTicketError("")

      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
      if (!token) {
        setTicketError("No access token found. Please login again.")
        return
      }

      let url = `${API_BASE_URL}/tickets/my-tickets`
      if (statusFilter === "open") {
        url += "?status_filter=false"
      } else if (statusFilter === "resolved") {
        url += "?status_filter=true"
      }

      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch tickets: ${response.status}`)
      }

      const data = await response.json()
      setTickets(data.tickets || [])
    } catch (err) {
      console.error("Error fetching tickets:", err)
      setTicketError(err.message || "Failed to fetch tickets")
    } finally {
      setLoadingTickets(false)
    }
  }

  const fetchTicketDetails = async (ticketId) => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setSelectedTicket(data)
        setShowTicketModal(true)
      }
    } catch (err) {
      console.error("Error fetching ticket details:", err)
    }
  }

  const handleSubmitTicket = async (e) => {
    e.preventDefault()
    setSubmittingTicket(true)
    setTicketError("")
    setTicketSuccess("")

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null
      if (!token) {
        throw new Error("No access token found. Please login again.")
      }

      // Validate form
      if (!ticketForm.subject.trim() || ticketForm.subject.length < 5) {
        throw new Error("Subject must be at least 5 characters")
      }
      if (!ticketForm.description.trim() || ticketForm.description.length < 10) {
        throw new Error("Description must be at least 10 characters")
      }

      const response = await fetch(`${API_BASE_URL}/tickets`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: ticketForm.subject.trim(),
          description: ticketForm.description.trim(),
          priority: ticketForm.priority.toLowerCase(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        let errorMessage = "Failed to create ticket"
        
        // Handle different error formats
        if (data.message) {
          errorMessage = data.message
          // Handle database schema errors more gracefully
          if (data.message.includes('column') && data.message.includes('does not exist')) {
            errorMessage = "Server configuration error. Please contact support or try again later."
          } else if (data.code === '42703') {
            errorMessage = "Server configuration error. Please contact support."
          }
        } else if (data.detail) {
          if (Array.isArray(data.detail)) {
            errorMessage = data.detail.map(err => err.msg || err.message || JSON.stringify(err)).join(', ')
          } else {
            errorMessage = data.detail
          }
        } else if (data.error) {
          errorMessage = data.error
        }
        
        throw new Error(errorMessage)
      }

      setTicketSuccess(`Ticket created successfully! Ticket ID: ${data.ticket_id}`)
      setTicketForm({
        subject: "",
        category: "",
        priority: "medium",
        description: "",
      })
      
      // Refresh tickets list
      await fetchTickets()
      
      // Clear success message after 5 seconds
      setTimeout(() => setTicketSuccess(""), 5000)
    } catch (err) {
      console.error("Error creating ticket:", err)
      setTicketError(err.message || "Failed to create ticket. Please try again.")
    } finally {
      setSubmittingTicket(false)
    }
  }

  const filteredFAQs = faqs.filter(
    (faq) =>
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return dateString
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
      case "medium":
        return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400"
      case "low":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
      default:
        return ""
    }
  }

  return (
    <div className="space-y-6 p-6 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <HelpCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Help & Support</h1>
            <p className="text-gray-600 mt-1">Get help with your teaching journey</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white border-gray-200 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm text-gray-900">Live Chat</h3>
                <p className="text-xs text-gray-500">Chat with support team</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm text-gray-900">Email Support</h3>
                <p className="text-xs text-gray-500">support@mylanguageguru.com</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-gray-200 shadow-md hover:shadow-lg transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Phone className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm text-gray-900">Phone Support</h3>
                <p className="text-xs text-gray-500">+1 (555) 123-4567</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="faq" className="space-y-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1">
          <TabsList className="grid w-full grid-cols-4 bg-transparent">
            <TabsTrigger value="faq" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">FAQ</TabsTrigger>
            <TabsTrigger value="tickets" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">My Tickets</TabsTrigger>
            <TabsTrigger value="contact" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">Contact Us</TabsTrigger>
            <TabsTrigger value="resources" className="data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700">Resources</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="faq" className="space-y-4">
          {/* Search */}
          <Card className="bg-white border-gray-200 shadow-md">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search FAQs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* FAQ List */}
          <Card className="bg-white border-gray-200 shadow-md">
            <CardHeader className="border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                </div>
                <CardTitle className="text-lg font-semibold text-gray-900">Frequently Asked Questions</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <Accordion type="single" collapsible className="space-y-2">
                {filteredFAQs.map((faq) => (
                  <AccordionItem key={faq.id} value={`faq-${faq.id}`} className="border border-gray-200 rounded-lg px-3">
                    <AccordionTrigger className="text-left hover:no-underline py-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Badge variant="outline" className="text-xs bg-gray-100">
                          {faq.category}
                        </Badge>
                        <span className="font-medium">{faq.question}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-gray-600 pb-3">{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tickets" className="space-y-4">
          <Card className="bg-white border-gray-200 shadow-md">
            <CardHeader className="border-b border-gray-100 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-4 h-4 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg font-semibold text-gray-900">My Support Tickets</CardTitle>
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[150px] h-9">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="all" className="">All Tickets</SelectItem>
                    <SelectItem value="open" className="">Open Only</SelectItem>
                    <SelectItem value="resolved" className="">Resolved Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {ticketError && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-lg mb-3 flex items-center gap-2 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{ticketError}</span>
                </div>
              )}
              {loadingTickets ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                </div>
              ) : tickets.length === 0 ? (
                <div className="text-center py-8">
                  <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <MessageCircle className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-sm font-semibold text-gray-900 mb-1">No tickets found</p>
                  <p className="text-xs text-gray-600">
                    {statusFilter !== "all"
                      ? "No tickets match the selected filter"
                      : "You haven&apos;t created any support tickets yet"}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50/30 hover:border-blue-300 transition-all">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 space-y-2 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="font-mono text-xs bg-gray-100">
                              {ticket.id.slice(0, 8)}...
                            </Badge>
                            <Badge
                              className={
                                !ticket.status
                                  ? "bg-orange-100 text-orange-700 border-orange-200"
                                  : "bg-green-100 text-green-700 border-green-200"
                              }
                              variant="outline"
                            >
                              {ticket.status ? "Resolved" : "Open"}
                            </Badge>
                            <Badge className={getPriorityColor(ticket.priority)} variant="outline">
                              {ticket.priority}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-sm text-gray-900">{ticket.subject}</h3>
                          <p className="text-xs text-gray-600 line-clamp-1">
                            {ticket.description}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDate(ticket.created_at)}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fetchTicketDetails(ticket.id)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200 h-8"
                        >
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="space-y-4">
          <Card className="bg-white border-gray-200 shadow-md">
            <CardHeader className="border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <Send className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg font-semibold text-gray-900">Submit a Support Ticket</CardTitle>
                  <CardDescription className="text-sm text-gray-500">
                    Describe your issue and we&apos;ll get back to you
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {ticketSuccess && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-3 py-2 rounded-lg mb-3 flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{ticketSuccess}</span>
                </div>
              )}
              {ticketError && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-3 py-2 rounded-lg mb-3 flex items-center gap-2 text-sm">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{ticketError}</span>
                </div>
              )}
              <form onSubmit={handleSubmitTicket} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="subject" className="text-sm">Subject *</Label>
                    <Input
                      id="subject"
                      value={ticketForm.subject}
                      onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                      placeholder="Brief description (min 5 chars)"
                      required
                      minLength={5}
                      className="h-9 text-sm"
                    />
                    <p className="text-xs text-gray-500">
                      {ticketForm.subject.length}/200
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="priority" className="text-sm">Priority *</Label>
                    <Select
                      value={ticketForm.priority}
                      onValueChange={(value) => setTicketForm({ ...ticketForm, priority: value })}
                    >
                      <SelectTrigger id="priority" className="h-9">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="low" className="">Low</SelectItem>
                        <SelectItem value="medium" className="">Medium</SelectItem>
                        <SelectItem value="high" className="">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description" className="text-sm">Description *</Label>
                  <Textarea
                    id="description"
                    value={ticketForm.description}
                    onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                    placeholder="Provide detailed information about your issue... (min 10 characters)"
                    rows={4}
                    required
                    minLength={10}
                    className="text-sm"
                  />
                  <p className="text-xs text-gray-500">
                    {ticketForm.description.length}/5000 characters
                  </p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-blue-600 hover:bg-blue-700" 
                  disabled={submittingTicket}
                >
                  {submittingTicket ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Submit Ticket
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resources.map((resource, index) => {
              const IconComponent = resource.icon
              if (resource.type === "Guide" && resource.title.toLowerCase().includes("teacher")) {
                return (
                  <Card key={index} className="bg-white border-gray-200 shadow-md hover:shadow-lg transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <IconComponent className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm text-gray-900 mb-1">{resource.title}</h3>
                          <p className="text-xs text-gray-500 mb-2">{resource.description}</p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => setShowTeacherGuide(true)}
                          >
                            <ExternalLink className="w-3 h-3 mr-1" />
                            Open Guide
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              }
              return (
                <Card key={index} className="bg-white border-gray-200 shadow-md hover:shadow-lg transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <IconComponent className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-gray-900 mb-1">{resource.title}</h3>
                        <p className="text-xs text-gray-500 mb-2">{resource.description}</p>
                        <Button variant="outline" size="sm" className="h-7 text-xs">
                          <ExternalLink className="w-3 h-3 mr-1" />
                          Open {resource.type}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
          
          {/* {showTeacherGuide && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div className="relative bg-white dark:bg-gray-900 rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <button
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl font-bold"
                  onClick={() => setShowTeacherGuide(false)}
                  aria-label="Close"
                >
                  &times;
                </button>
                <TeacherGuide />
              </div>
            </div>
          )} */}

          {/* Contact Information */}
          <Card className="bg-white border-gray-200 shadow-md">
            <CardHeader className="border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Phone className="w-4 h-4 text-gray-600" />
                </div>
                <CardTitle className="text-lg font-semibold text-gray-900">Contact Information</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-sm mb-2 text-gray-900">Support Hours</h4>
                  <div className="text-xs text-gray-600 space-y-0.5">
                    <p>Mon-Fri: 9:00 AM - 6:00 PM EST</p>
                    <p>Saturday: 10:00 AM - 4:00 PM EST</p>
                    <p>Sunday: Closed</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-2 text-gray-900">Response Times</h4>
                  <div className="text-xs text-gray-600 space-y-0.5">
                    <p>Live Chat: Immediate</p>
                    <p>Email: Within 24 hours</p>
                    <p>Phone: During business hours</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Ticket Details Modal */}
      <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white">
          {selectedTicket && (
            <>
              <DialogHeader className="border-b border-gray-100 pb-3">
                <div className="flex items-center justify-between">
                  <DialogTitle className="text-lg font-semibold text-gray-900">{selectedTicket.subject}</DialogTitle>
                  <Badge className={getPriorityColor(selectedTicket.priority)} variant="outline">
                    {selectedTicket.priority}
                  </Badge>
                </div>
                <DialogDescription className="text-xs text-gray-500 mt-1">
                  ID: {selectedTicket.id.slice(0, 8)}... • {formatDate(selectedTicket.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 pt-4">
                {/* Ticket Info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Label className="text-xs font-semibold text-gray-700 w-20">Status:</Label>
                    <Badge
                      className={
                        !selectedTicket.status
                          ? "bg-orange-100 text-orange-700 border-orange-200"
                          : "bg-green-100 text-green-700 border-green-200"
                      }
                      variant="outline"
                    >
                      {selectedTicket.status ? "Resolved" : "Open"}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-gray-700 mb-1 block">Description</Label>
                    <p className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-3 rounded-lg border border-gray-200">
                      {selectedTicket.description}
                    </p>
                  </div>
                </div>

                {/* Replies Section */}
                <div className="space-y-3 border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                      Support Replies
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">
                        {selectedTicket.replies?.length || 0}
                      </Badge>
                    </Label>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {selectedTicket.replies && selectedTicket.replies.length > 0 ? (
                      selectedTicket.replies.map((reply) => (
                        <div
                          key={reply.id}
                          className="p-3 bg-gray-50 border border-gray-200 rounded-lg"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <User className="w-3 h-3 text-blue-500" />
                              <span className="text-xs font-semibold text-gray-800">
                                {reply.admin_name || "Admin"}
                              </span>
                            </div>
                            <span className="text-xs text-gray-500">
                              {formatDate(reply.created_at)}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed">
                            {reply.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="py-6 bg-gray-50 rounded-lg flex flex-col items-center text-center border border-gray-200">
                        <MessageCircle className="w-8 h-8 text-gray-400 mb-2" />
                        <p className="text-xs font-medium text-gray-600">No replies yet</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Our support team will respond soon.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
