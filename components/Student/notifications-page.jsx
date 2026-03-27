"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, CheckCircle, Clock, Trophy, BookOpen, Users, Settings, Trash2, Loader2, AlertCircle, X, RefreshCw } from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const API_ENDPOINTS = {
  notifications: `${API_BASE_URL}/notifications`,
  notification: (id) => `${API_BASE_URL}/notifications/${id}`,
  markRead: (id) => `${API_BASE_URL}/notifications/${id}/read`,
  markAllRead: `${API_BASE_URL}/notifications/read-all`,
  deleteNotification: (id) => `${API_BASE_URL}/notifications/${id}`,
  deleteMultiple: `${API_BASE_URL}/notifications/bulk-delete`,
}

// Icon mapping based on notification type
const getNotificationIcon = (type) => {
  const iconMap = {
    achievement: Trophy,
    course: BookOpen,
    assignment: Clock,
    community: Users,
    system: Settings,
    default: Bell,
  }
  return iconMap[type?.toLowerCase()] || iconMap.default
}

// Color mapping based on notification type
const getNotificationColors = (type, isRead = false) => {
  const colorMap = {
    achievement: {
      color: "text-yellow-600 dark:text-yellow-400",
      bgColor: isRead ? "bg-gray-50 dark:bg-gray-800" : "bg-yellow-50 dark:bg-yellow-900/20",
    },
    course: {
      color: "text-blue-600 dark:text-blue-400",
      bgColor: isRead ? "bg-gray-50 dark:bg-gray-800" : "bg-blue-50 dark:bg-blue-900/20",
    },
    assignment: {
      color: "text-orange-600 dark:text-orange-400",
      bgColor: isRead ? "bg-gray-50 dark:bg-gray-800" : "bg-orange-50 dark:bg-orange-900/20",
    },
    community: {
      color: "text-green-600 dark:text-green-400",
      bgColor: isRead ? "bg-gray-50 dark:bg-gray-800" : "bg-green-50 dark:bg-green-900/20",
    },
    system: {
      color: "text-gray-600 dark:text-gray-400",
      bgColor: isRead ? "bg-gray-50 dark:bg-gray-800" : "bg-gray-50 dark:bg-gray-800",
    },
    default: {
      color: "text-purple-600 dark:text-purple-400",
      bgColor: isRead ? "bg-gray-50 dark:bg-gray-800" : "bg-purple-50 dark:bg-purple-900/20",
    },
  }
  return colorMap[type?.toLowerCase()] || colorMap.default
}

// Format time ago
const formatTimeAgo = (dateString) => {
  if (!dateString) return "Just now"
  const date = new Date(dateString)
  const now = new Date()
  const diffInSeconds = Math.floor((now - date) / 1000)

  if (diffInSeconds < 60) return "Just now"
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minute${Math.floor(diffInSeconds / 60) > 1 ? 's' : ''} ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hour${Math.floor(diffInSeconds / 3600) > 1 ? 's' : ''} ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} day${Math.floor(diffInSeconds / 86400) > 1 ? 's' : ''} ago`
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} week${Math.floor(diffInSeconds / 604800) > 1 ? 's' : ''} ago`
  return date.toLocaleDateString()
}

// Get notifications count for today and this week
const getNotificationStats = (notifications) => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

  const todayCount = notifications.filter(notif => {
    const notifDate = new Date(notif.created_at || notif.createdAt)
    return notifDate >= today
  }).length

  const weekCount = notifications.filter(notif => {
    const notifDate = new Date(notif.created_at || notif.createdAt)
    return notifDate >= weekAgo
  }).length

  return { todayCount, weekCount }
}

export function NotificationsPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notifications, setNotifications] = useState([])
  const [selectedNotifications, setSelectedNotifications] = useState([])
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError(null)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const response = await fetch(API_ENDPOINTS.notifications, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          setNotifications([])
          return
        }
        throw new Error(`Failed to fetch notifications: ${response.status}`)
      }

      const data = await response.json()
      
      // Handle different response formats
      let notificationsArray = []
      if (Array.isArray(data)) {
        notificationsArray = data
      } else if (data.notifications && Array.isArray(data.notifications)) {
        notificationsArray = data.notifications
      } else if (data.data && Array.isArray(data.data)) {
        notificationsArray = data.data
      }

      // Sort by created_at (newest first)
      notificationsArray.sort((a, b) => {
        const dateA = new Date(a.created_at || a.createdAt || 0)
        const dateB = new Date(b.created_at || b.createdAt || 0)
        return dateB - dateA
      })

      setNotifications(notificationsArray)
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setError(err.message || 'Failed to load notifications')
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (ids) => {
    if (!ids || ids.length === 0) return

    try {
      setActionLoading(true)
      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required')
      }

      // Mark each notification as read
      await Promise.all(
        ids.map(id =>
          fetch(API_ENDPOINTS.markRead(id), {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            }
          })
        )
      )

      // Update local state
      setNotifications(prev =>
        prev.map(notif =>
          ids.includes(notif.id) ? { ...notif, is_read: true, read: true } : notif
        )
      )

      setSelectedNotifications([])
    } catch (err) {
      console.error('Error marking notifications as read:', err)
      setError(err.message || 'Failed to mark notifications as read')
    } finally {
      setActionLoading(false)
    }
  }

  const markAllAsRead = async () => {
    try {
      setActionLoading(true)
      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required')
      }

      const response = await fetch(API_ENDPOINTS.markAllRead, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Failed to mark all as read')
      }

      // Update local state
      setNotifications(prev =>
        prev.map(notif => ({ ...notif, is_read: true, read: true }))
      )

      setSelectedNotifications([])
    } catch (err) {
      console.error('Error marking all as read:', err)
      setError(err.message || 'Failed to mark all as read')
    } finally {
      setActionLoading(false)
    }
  }

  const deleteNotifications = async (ids) => {
    if (!ids || ids.length === 0) return

    if (!confirm(`Are you sure you want to delete ${ids.length} notification(s)?`)) {
      return
    }

    try {
      setActionLoading(true)
      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required')
      }

      // Delete each notification
      await Promise.all(
        ids.map(id =>
          fetch(API_ENDPOINTS.deleteNotification(id), {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            }
          })
        )
      )

      // Update local state
      setNotifications(prev => prev.filter(notif => !ids.includes(notif.id)))
      setSelectedNotifications([])
    } catch (err) {
      console.error('Error deleting notifications:', err)
      setError(err.message || 'Failed to delete notifications')
    } finally {
      setActionLoading(false)
    }
  }

  const toggleNotificationSelection = (id) => {
    setSelectedNotifications((prev) =>
      prev.includes(id) ? prev.filter((notifId) => notifId !== id) : [...prev, id]
    )
  }

  const handleNotificationClick = (notification) => {
    // Mark as read when clicked if unread
    if (!notification.is_read && !notification.read) {
      markAsRead([notification.id])
    }
  }

  // Separate notifications into read and unread
  const unreadNotifications = notifications.filter(notif => !notif.is_read && !notif.read)
  const readNotifications = notifications.filter(notif => notif.is_read || notif.read)
  const stats = getNotificationStats(notifications)

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 sm:h-16 sm:w-16 animate-spin text-blue-600" />
          <p className="mt-4 text-sm sm:text-base text-gray-600 dark:text-gray-400">Loading notifications...</p>
        </div>
      </div>
    )
  }

  if (error && notifications.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="mx-auto h-12 w-12 sm:h-16 sm:w-16 text-red-500" />
          <p className="mt-4 text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">Failed to load notifications</p>
          <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-400">{error}</p>
          <Button 
            onClick={fetchNotifications}
            className="mt-4 sm:mt-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 md:space-y-8 p-4 sm:p-6 md:p-8 bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Notifications
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-gray-600 dark:text-gray-400 mt-1 sm:mt-2">
            Stay updated with your learning progress and activities
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-3 w-full sm:w-auto">
          <Button 
            variant="outline" 
            size="sm"
            onClick={fetchNotifications}
            disabled={actionLoading}
            className="flex-1 sm:flex-initial"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${actionLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={markAllAsRead}
            disabled={actionLoading || unreadNotifications.length === 0}
            className="flex-1 sm:flex-initial"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Mark All Read
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400 px-4 sm:px-6 py-3 sm:py-4 rounded-xl flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 sm:gap-3">
            <AlertCircle className="w-5 h-5 sm:w-6 sm:h-5 flex-shrink-0" />
            <span className="text-sm sm:text-base">{error}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setError(null)} className="flex-shrink-0">
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Notification Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 dark:from-blue-900/20 dark:to-indigo-900/20 hover:shadow-lg transition-shadow">
          <CardContent className="p-4 sm:p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400 truncate">Unread</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-700 dark:text-blue-300 mt-1">
                  {unreadNotifications.length}
                </p>
              </div>
              <Bell className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-blue-600 dark:text-blue-400 flex-shrink-0 ml-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 dark:from-green-900/20 dark:to-emerald-900/20 hover:shadow-lg transition-shadow">
          <CardContent className="p-4 sm:p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-green-600 dark:text-green-400 truncate">Total Today</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-green-700 dark:text-green-300 mt-1">
                  {stats.todayCount}
                </p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-green-600 dark:text-green-400 flex-shrink-0 ml-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 dark:from-purple-900/20 dark:to-pink-900/20 hover:shadow-lg transition-shadow col-span-2 lg:col-span-1">
          <CardContent className="p-4 sm:p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-medium text-purple-600 dark:text-purple-400 truncate">This Week</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-700 dark:text-purple-300 mt-1">
                  {stats.weekCount}
                </p>
              </div>
              <Trophy className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 text-purple-600 dark:text-purple-400 flex-shrink-0 ml-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bulk Actions */}
      {selectedNotifications.length > 0 && (
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800 shadow-md">
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <span className="text-sm sm:text-base font-semibold text-gray-900 dark:text-white">
                {selectedNotifications.length} notification{selectedNotifications.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => markAsRead(selectedNotifications)}
                  disabled={actionLoading}
                  className="flex-1 sm:flex-initial bg-white dark:bg-gray-800"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark as Read
                </Button>
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => deleteNotifications(selectedNotifications)}
                  disabled={actionLoading}
                  className="flex-1 sm:flex-initial bg-white dark:bg-gray-800 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notifications List */}
      <Tabs defaultValue="unread" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 max-w-md h-auto p-1 sm:p-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg sm:rounded-xl">
          <TabsTrigger value="unread" className="text-xs sm:text-sm md:text-base py-2 sm:py-2.5 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
            Unread ({unreadNotifications.length})
          </TabsTrigger>
          <TabsTrigger value="all" className="text-xs sm:text-sm md:text-base py-2 sm:py-2.5 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700">
            All ({notifications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unread" className="space-y-3 sm:space-y-4">
          {unreadNotifications.length === 0 ? (
            <Card className="border-0 shadow-md">
              <CardContent className="p-8 sm:p-12 md:p-16 text-center">
                <Bell className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto mb-4 sm:mb-6 text-gray-300" />
                <p className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No unread notifications
                </p>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                  You're all caught up! Check back later for new updates.
                </p>
              </CardContent>
            </Card>
          ) : (
            unreadNotifications.map((notification) => {
              const IconComponent = getNotificationIcon(notification.type || notification.notification_type)
              const colors = getNotificationColors(notification.type || notification.notification_type, false)
              const isSelected = selectedNotifications.includes(notification.id)

              return (
                <Card
                  key={notification.id}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-0 shadow-md bg-white dark:bg-gray-800 ${
                    isSelected ? "ring-2 ring-blue-500 dark:ring-blue-400" : ""
                  }`}
                  onClick={() => {
                    toggleNotificationSelection(notification.id)
                    handleNotificationClick(notification)
                  }}
                >
                  <CardContent className="p-4 sm:p-5 md:p-6">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${colors.bgColor}`}>
                        <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 ${colors.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 sm:gap-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm sm:text-base md:text-lg text-gray-900 dark:text-white mb-1 sm:mb-2">
                              {notification.title || notification.message || 'Notification'}
                            </h3>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 sm:mb-3 line-clamp-2">
                              {notification.message || notification.description || notification.body || ''}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500">
                              {formatTimeAgo(notification.created_at || notification.createdAt || notification.timestamp)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Badge variant="secondary" className="text-xs sm:text-sm">
                              {notification.type || notification.notification_type || 'general'}
                            </Badge>
                            <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4 sm:space-y-6">
          {notifications.length === 0 ? (
            <Card className="border-0 shadow-md">
              <CardContent className="p-8 sm:p-12 md:p-16 text-center">
                <Bell className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto mb-4 sm:mb-6 text-gray-300" />
                <p className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  No notifications
                </p>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                  You don't have any notifications yet. Check back later for updates.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Unread Notifications */}
              {unreadNotifications.length > 0 && (
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    Unread ({unreadNotifications.length})
                  </h3>
                  {unreadNotifications.map((notification) => {
                    const IconComponent = getNotificationIcon(notification.type || notification.notification_type)
                    const colors = getNotificationColors(notification.type || notification.notification_type, false)
                    const isSelected = selectedNotifications.includes(notification.id)

                    return (
                      <Card
                        key={notification.id}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-0 shadow-md bg-white dark:bg-gray-800 ${
                          isSelected ? "ring-2 ring-blue-500 dark:ring-blue-400" : ""
                        }`}
                        onClick={() => {
                          toggleNotificationSelection(notification.id)
                          handleNotificationClick(notification)
                        }}
                      >
                        <CardContent className="p-4 sm:p-5 md:p-6">
                          <div className="flex items-start gap-3 sm:gap-4">
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${colors.bgColor}`}>
                              <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 ${colors.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 sm:gap-4">
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-sm sm:text-base md:text-lg text-gray-900 dark:text-white mb-1 sm:mb-2">
                                    {notification.title || notification.message || 'Notification'}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 sm:mb-3 line-clamp-2">
                                    {notification.message || notification.description || notification.body || ''}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-500">
                                    {formatTimeAgo(notification.created_at || notification.createdAt || notification.timestamp)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <Badge variant="secondary" className="text-xs sm:text-sm">
                                    {notification.type || notification.notification_type || 'general'}
                                  </Badge>
                                  <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 bg-blue-600 dark:bg-blue-400 rounded-full"></div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}

              {/* Read Notifications */}
              {readNotifications.length > 0 && (
                <div className="space-y-3 sm:space-y-4">
                  <h3 className="text-base sm:text-lg md:text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2 mt-6 sm:mt-8">
                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    Earlier ({readNotifications.length})
                  </h3>
                  {readNotifications.map((notification) => {
                    const IconComponent = getNotificationIcon(notification.type || notification.notification_type)
                    const colors = getNotificationColors(notification.type || notification.notification_type, true)
                    const isSelected = selectedNotifications.includes(notification.id)

                    return (
                      <Card
                        key={notification.id}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-md border-0 shadow-sm bg-white dark:bg-gray-800 opacity-90 ${
                          isSelected ? "ring-2 ring-blue-500 dark:ring-blue-400 opacity-100" : ""
                        }`}
                        onClick={() => toggleNotificationSelection(notification.id)}
                      >
                        <CardContent className="p-4 sm:p-5 md:p-6">
                          <div className="flex items-start gap-3 sm:gap-4">
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${colors.bgColor}`}>
                              <IconComponent className={`w-5 h-5 sm:w-6 sm:h-6 ${colors.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 sm:gap-4">
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-sm sm:text-base md:text-lg text-gray-900 dark:text-white mb-1 sm:mb-2">
                                    {notification.title || notification.message || 'Notification'}
                                  </h3>
                                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2 sm:mb-3 line-clamp-2">
                                    {notification.message || notification.description || notification.body || ''}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-500">
                                    {formatTimeAgo(notification.created_at || notification.createdAt || notification.timestamp)}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 flex-shrink-0">
                                  <Badge variant="secondary" className="text-xs sm:text-sm">
                                    {notification.type || notification.notification_type || 'general'}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
