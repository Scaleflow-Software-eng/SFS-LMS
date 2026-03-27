"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Ticket,
  Search,
  Filter,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Trash2,
  Edit,
  Eye,
  Send,
  TrendingUp,
  Clock,
  User,
} from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

interface TicketReply {
  id: string
  ticket_id: string
  admin_id?: string
  admin_name?: string
  message: string
  created_at: string
}

interface Ticket {
  id: string
  student_name: string
  user_id?: string
  subject: string
  description: string
  priority: "low" | "medium" | "high"
  status: boolean // false = open, true = resolved
  created_at: string
  updated_at: string
  replies?: TicketReply[]
  reply_count?: number
}

interface Statistics {
  total_tickets: number
  open_tickets: number
  resolved_tickets: number
  high_priority: number
  medium_priority: number
  low_priority: number
  resolution_percentage: number
}

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [statistics, setStatistics] = useState<Statistics | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  
  // Ticket details modal
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null)
  const [showTicketModal, setShowTicketModal] = useState(false)
  const [newComment, setNewComment] = useState("")
  const [submittingComment, setSubmittingComment] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [deletingTicket, setDeletingTicket] = useState<string | null>(null)

  useEffect(() => {
    fetchTickets()
    fetchStatistics()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, priorityFilter])

  const fetchTickets = async () => {
    try {
      setLoading(true)
      setError("")

      const token = localStorage.getItem("access_token")
      if (!token) {
        setError("No access token found. Please login again.")
        return
      }

      let url = `${API_BASE_URL}/tickets/admin/all-tickets?`
      const params = new URLSearchParams()
      
      if (statusFilter === "open") {
        params.append("status_filter", "false")
      } else if (statusFilter === "resolved") {
        params.append("status_filter", "true")
      }
      
      if (priorityFilter !== "all") {
        params.append("priority_filter", priorityFilter)
      }

      url += params.toString()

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
    } catch (err: any) {
      console.error("Error fetching tickets:", err)
      setError(err.message || "Failed to fetch tickets")
    } finally {
      setLoading(false)
    }
  }

  const fetchStatistics = async () => {
    try {
      const token = localStorage.getItem("access_token")
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/tickets/admin/statistics`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (response.ok) {
        const data = await response.json()
        setStatistics(data)
      }
    } catch (err) {
      console.error("Error fetching statistics:", err)
    }
  }

  const fetchTicketDetails = async (ticketId: string) => {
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

  const handleAddComment = async () => {
    if (!selectedTicket || !newComment.trim()) return

    try {
      setSubmittingComment(true)
      const token = localStorage.getItem("access_token")
      if (!token) return

      const response = await fetch(
        `${API_BASE_URL}/tickets/${selectedTicket.id}/comments`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: newComment.trim(),
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to add comment")
      }

      setNewComment("")
      // Refresh ticket details
      await fetchTicketDetails(selectedTicket.id)
      await fetchTickets()
    } catch (err) {
      console.error("Error adding comment:", err)
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleUpdateStatus = async (ticketId: string, status: boolean) => {
    try {
      setUpdatingStatus(true)
      const token = localStorage.getItem("access_token")
      if (!token) return

      const response = await fetch(
        `${API_BASE_URL}/tickets/${ticketId}/status`,
        {
          method: "PATCH",
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: status,
          }),
        }
      )

      if (!response.ok) {
        throw new Error("Failed to update status")
      }

      await fetchTickets()
      await fetchStatistics()
      if (selectedTicket?.id === ticketId) {
        await fetchTicketDetails(ticketId)
      }
    } catch (err) {
      console.error("Error updating status:", err)
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm("Are you sure you want to delete this ticket? This action cannot be undone.")) {
      return
    }

    try {
      setDeletingTicket(ticketId)
      const token = localStorage.getItem("access_token")
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!response.ok) {
        throw new Error("Failed to delete ticket")
      }

      await fetchTickets()
      await fetchStatistics()
      if (selectedTicket?.id === ticketId) {
        setShowTicketModal(false)
        setSelectedTicket(null)
      }
    } catch (err) {
      console.error("Error deleting ticket:", err)
    } finally {
      setDeletingTicket(null)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await Promise.all([fetchTickets(), fetchStatistics()])
    setRefreshing(false)
  }

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.student_name.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSearch
  })

  const formatDate = (dateString: string) => {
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
      case "low":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
      default:
        return ""
    }
  }

  if (loading && tickets.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-muted-foreground">Loading tickets...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Ticket Management</h1>
          <p className="text-muted-foreground mt-1">Manage and respond to support tickets</p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing} variant="outline">
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid gap-4 md:grid-cols-4 lg:grid-cols-7">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.total_tickets}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Open</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{statistics.open_tickets}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{statistics.resolved_tickets}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{statistics.high_priority}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Medium</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{statistics.medium_priority}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Low</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{statistics.low_priority}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Resolution Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.resolution_percentage.toFixed(1)}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search tickets by subject, description, or student name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent className="">
                <SelectItem value="all" className="">All Status</SelectItem>
                <SelectItem value="open" className="">Open</SelectItem>
                <SelectItem value="resolved" className="">Resolved</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by priority" />
              </SelectTrigger>
              <SelectContent className="">
                <SelectItem value="all" className="">All Priority</SelectItem>
                <SelectItem value="high" className="">High</SelectItem>
                <SelectItem value="medium" className="">Medium</SelectItem>
                <SelectItem value="low" className="">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tickets Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tickets ({filteredTickets.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTickets.length === 0 ? (
            <div className="text-center py-12">
              <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-lg font-semibold text-gray-900 mb-2">No tickets found</p>
              <p className="text-sm text-gray-600">
                {searchQuery || statusFilter !== "all" || priorityFilter !== "all"
                  ? "Try adjusting your filters"
                  : "No tickets have been created yet"}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-mono text-xs">{ticket.id.slice(0, 8)}...</TableCell>
                    <TableCell>{ticket.student_name}</TableCell>
                    <TableCell className="max-w-md truncate">{ticket.subject}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getPriorityColor(ticket.priority)}>
                        {ticket.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={ticket.status ? "default" : "outline"}
                        className={ticket.status ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}
                      >
                        {ticket.status ? "Resolved" : "Open"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(ticket.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => fetchTicketDetails(ticket.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUpdateStatus(ticket.id, !ticket.status)}
                          disabled={updatingStatus}
                        >
                          {ticket.status ? (
                            <XCircle className="w-4 h-4 text-orange-600" />
                          ) : (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteTicket(ticket.id)}
                          disabled={deletingTicket === ticket.id}
                        >
                          {deletingTicket === ticket.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4 text-red-600" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Ticket Details Modal */}
      <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
          {selectedTicket && (
            <>
              <DialogHeader className="">
                <DialogTitle className="flex items-center justify-between">
                  <span>{selectedTicket.subject}</span>
                  <Badge variant="outline" className={getPriorityColor(selectedTicket.priority)}>
                    {selectedTicket.priority}
                  </Badge>
                </DialogTitle>
                <DialogDescription className="">
                  Ticket ID: {selectedTicket.id} • Created: {formatDate(selectedTicket.created_at)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Ticket Info */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold">Student</Label>
                    <p className="text-sm">{selectedTicket.student_name}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold">Description</Label>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {selectedTicket.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div>
                      <Label className="text-sm font-semibold">Status</Label>
                      <Badge
                        variant="outline"
                        className={selectedTicket.status ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}
                      >
                        {selectedTicket.status ? "Resolved" : "Open"}
                      </Badge>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedTicket.id, !selectedTicket.status)}
                      disabled={updatingStatus}
                    >
                      {updatingStatus ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : selectedTicket.status ? (
                        <>
                          <XCircle className="w-4 h-4 mr-2" />
                          Reopen
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Mark Resolved
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* Replies Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold">
                      Replies ({selectedTicket.replies?.length || 0})
                    </Label>
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {selectedTicket.replies && selectedTicket.replies.length > 0 ? (
                      selectedTicket.replies.map((reply) => (
                        <div key={reply.id} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium">
                                {reply.admin_name || "Admin"}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(reply.created_at)}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {reply.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No replies yet
                      </p>
                    )}
                  </div>
                </div>

                {/* Add Comment */}
                <div className="space-y-2">
                  <Label htmlFor="comment">Add Reply</Label>
                  <Textarea
                    id="comment"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Type your reply here..."
                    rows={3}
                  />
                  <Button
                    onClick={handleAddComment}
                    disabled={!newComment.trim() || submittingComment}
                    className="w-full"
                  >
                    {submittingComment ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 mr-2" />
                        Send Reply
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

