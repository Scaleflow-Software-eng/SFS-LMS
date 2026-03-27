"use client"

import { useState, useEffect } from "react"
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

const faqs = [
  {
    id: 1,
    question: "How do I reset my password?",
    answer:
      "You can reset your password by clicking on 'Forgot Password' on the login page. We'll send you a reset link via email.",
    category: "Account",
  },
  {
    id: 2,
    question: "Can I change my course after enrollment?",
    answer:
      "Yes, you can switch courses within the first 7 days of enrollment. Go to My Courses and click 'Switch Course' next to your current course.",
    category: "Courses",
  },
  {
    id: 3,
    question: "How are my grades calculated?",
    answer:
      "Your grades are calculated based on quiz scores, assignment submissions, and participation. Each component has different weightings as outlined in your course syllabus.",
    category: "Grading",
  },
  {
    id: 4,
    question: "What happens if I miss a deadline?",
    answer:
      "Late submissions are accepted up to 48 hours after the deadline with a 10% penalty. Contact your instructor for special circumstances.",
    category: "Assignments",
  },
  {
    id: 5,
    question: "How do I join study groups?",
    answer:
      "Visit the Community section and browse available study groups. Click 'Join Group' on any group that matches your language and level.",
    category: "Community",
  },
]

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const resources = [
  {
    title: "Getting Started Guide",
    description: "Complete guide for new students",
    type: "PDF",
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
    title: "User Manual",
    description: "Comprehensive platform documentation",
    type: "Web",
    icon: BookOpen,
    url: "#",
  },
]

export function SupportPage() {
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

  useEffect(() => {
    fetchTickets()
  }, [statusFilter])

  const fetchTickets = async () => {
    try {
      setLoadingTickets(true)
      setTicketError("")

      const token = localStorage.getItem("access_token")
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
      const token = localStorage.getItem("access_token")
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
      const token = localStorage.getItem("access_token")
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Help & Support</h1>
        <p className="text-muted-foreground mt-1">Get help with your learning journey</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20 cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 text-center">
            <MessageCircle className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto mb-4" />
            <h3 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">Live Chat</h3>
            <p className="text-sm text-blue-600/70 dark:text-blue-400/70">Chat with our support team</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 dark:from-green-900/20 dark:to-emerald-900/20 cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 text-center">
            <Mail className="w-12 h-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
            <h3 className="font-semibold text-green-700 dark:text-green-300 mb-2">Email Support</h3>
            <p className="text-sm text-green-600/70 dark:text-green-400/70">support@mylanguageguru.com</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 dark:from-purple-900/20 dark:to-pink-900/20 cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 text-center">
            <Phone className="w-12 h-12 text-purple-600 dark:text-purple-400 mx-auto mb-4" />
            <h3 className="font-semibold text-purple-700 dark:text-purple-300 mb-2">Phone Support</h3>
            <p className="text-sm text-purple-600/70 dark:text-purple-400/70">+91 9910911940</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="faq" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="faq">FAQ</TabsTrigger>
          <TabsTrigger value="tickets">My Tickets</TabsTrigger>
          <TabsTrigger value="contact">Contact Us</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="faq" className="space-y-6">
          {/* Search */}
          <Card>
            <CardContent className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search frequently asked questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* FAQ List */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5" />
                Frequently Asked Questions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="space-y-2">
                {filteredFAQs.map((faq) => (
                  <AccordionItem key={faq.id} value={`faq-${faq.id}`} className="border rounded-lg px-4">
                    <AccordionTrigger className="text-left hover:no-underline">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className="text-xs">
                          {faq.category}
                        </Badge>
                        <span>{faq.question}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tickets" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>My Support Tickets</CardTitle>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tickets</SelectItem>
                    <SelectItem value="open">Open Only</SelectItem>
                    <SelectItem value="resolved">Resolved Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {ticketError && (
                <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg mb-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{ticketError}</span>
                </div>
              )}
              {loadingTickets ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
              ) : tickets.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-900 mb-2">No tickets found</p>
                  <p className="text-sm text-gray-600">
                    {statusFilter !== "all"
                      ? "No tickets match the selected filter"
                      : "You haven&apos;t created any support tickets yet"}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3 flex-wrap">
                            <Badge variant="outline" className="font-mono text-xs">
                              {ticket.id.slice(0, 8)}...
                            </Badge>
                            <Badge
                              className={
                                !ticket.status
                                  ? "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400"
                                  : "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                              }
                            >
                              {ticket.status ? "Resolved" : "Open"}
                            </Badge>
                            <Badge className={getPriorityColor(ticket.priority)}>
                              {ticket.priority}
                            </Badge>
                          </div>
                          <h3 className="font-semibold">{ticket.subject}</h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {ticket.description}
                          </p>
                          <div className="text-sm text-muted-foreground">
                            <p>Created: {formatDate(ticket.created_at)}</p>
                            {ticket.updated_at !== ticket.created_at && (
                              <p>Last update: {formatDate(ticket.updated_at)}</p>
                            )}
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fetchTicketDetails(ticket.id)}
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Submit a Support Ticket</CardTitle>
              <CardDescription>
                Describe your issue and we&apos;ll get back to you as soon as possible
              </CardDescription>
            </CardHeader>
            <CardContent>
              {ticketSuccess && (
                <div className="bg-green-50 border-l-4 border-green-400 text-green-800 px-4 py-3 rounded-lg mb-4 flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{ticketSuccess}</span>
                </div>
              )}
              {ticketError && (
                <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg mb-4 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-medium">{ticketError}</span>
                </div>
              )}
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject *</Label>
                  <Input
                    id="subject"
                    value={ticketForm.subject}
                    onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                    placeholder="Brief description of your issue (min 5 characters)"
                    required
                    minLength={5}
                  />
                  <p className="text-xs text-muted-foreground">
                    {ticketForm.subject.length}/200 characters
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority *</Label>
                  <Select
                    value={ticketForm.priority}
                    onValueChange={(value) => setTicketForm({ ...ticketForm, priority: value })}
                  >
                    <SelectTrigger id="priority" className="">
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent className="">
                      <SelectItem value="low" className="">Low</SelectItem>
                      <SelectItem value="medium" className="">Medium</SelectItem>
                      <SelectItem value="high" className="">High</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    High: Critical issue blocking progress | Medium: Important issue | Low: Minor issue
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={ticketForm.description}
                    onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                    placeholder="Please provide detailed information about your issue... (min 10 characters)"
                    rows={5}
                    required
                    minLength={10}
                  />
                  <p className="text-xs text-muted-foreground">
                    {ticketForm.description.length}/5000 characters
                  </p>
                </div>

                <Button type="submit" className="w-full" disabled={submittingTicket}>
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

        <TabsContent value="resources" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {resources.map((resource, index) => {
              const IconComponent = resource.icon
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <IconComponent className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto mb-4" />
                    <h3 className="font-semibold mb-2">{resource.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Open {resource.type}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Support Hours</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Monday - Friday: 9:00 AM - 6:00 PM EST</p>
                    <p>Saturday: 10:00 AM - 4:00 PM EST</p>
                    <p>Sunday: Closed</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Response Times</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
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
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
          {selectedTicket && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <span>{selectedTicket.subject}</span>
                  <Badge className={getPriorityColor(selectedTicket.priority)}>
                    {selectedTicket.priority}
                  </Badge>
                </DialogTitle>
                <DialogDescription>
                  Ticket ID: {selectedTicket.id} • Created: {formatDate(selectedTicket.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Ticket Info */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold">Status</Label>
                    <div className="mt-1">
                      <Badge
                        className={
                          !selectedTicket.status
                            ? "bg-orange-100 text-orange-800"
                            : "bg-green-100 text-green-800"
                        }
                      >
                        {selectedTicket.status ? "Resolved" : "Open"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Description</Label>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap mt-1">
                      {selectedTicket.description}
                    </p>
                  </div>
                </div>

                {/* Replies Section */}
                <div className="space-y-5">
  <div className="flex items-center justify-between">
    <Label className="text-sm font-semibold flex items-center gap-2">
      Support Replies
      <span className="px-2 py-0.5 text-xs bg-blue-100 text-blue-600 rounded-full">
        {selectedTicket.replies?.length || 0}
      </span>
    </Label>
  </div>

  <div className="space-y-3 max-h-64 overflow-y-auto pr-1 custom-scroll">
    {selectedTicket.replies && selectedTicket.replies.length > 0 ? (
      selectedTicket.replies.map((reply) => (
        <div
          key={reply.id}
          className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
        >
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-semibold text-gray-800">
                {reply.admin_name || "Admin"}
              </span>
            </div>
            <span className="text-xs text-gray-500">
              {formatDate(reply.created_at)}
            </span>
          </div>

          <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
            {reply.message}
          </p>
        </div>
      ))
    ) : (
      <div className="py-10 bg-gray-50 rounded-xl flex flex-col items-center text-center border border-gray-200">
        <MessageCircle className="w-10 h-10 text-gray-400 mb-3" />
        <p className="text-sm font-medium text-gray-600">No replies yet</p>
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
