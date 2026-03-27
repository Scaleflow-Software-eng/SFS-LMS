"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { User, Bell, Settings, Loader2, AlertCircle, CheckCircle, Camera, X, Upload, Trash2, Save, Lock, Shield, Sparkles, Star, Mail } from "lucide-react"
import { useRouter } from "next/navigation"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const API_ENDPOINTS = {
  profile: `${API_BASE_URL}/profile/me`,
  updateProfile: `${API_BASE_URL}/profile/update`,
  uploadImage: `${API_BASE_URL}/profile/upload-image`,
  updateImage: `${API_BASE_URL}/profile/update-image`,
  deleteImage: `${API_BASE_URL}/profile/delete-image`,
  preferences: `${API_BASE_URL}/student/preferences`,
}

export function ProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [profile, setProfile] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  
  // Profile fields
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [mobileNo, setMobileNo] = useState("")
  const [country, setCountry] = useState("")
  const [timezone, setTimezone] = useState("")
  const [languagesInterested, setLanguagesInterested] = useState([])
  const [learningGoals, setLearningGoals] = useState([])
  
  // Image upload
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [showImageUpload, setShowImageUpload] = useState(false)
  
  // Password fields
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordLoading, setPasswordLoading] = useState(false)
  
  // Notification preferences
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [communityNotifications, setCommunityNotifications] = useState(true)
  const [reminderNotifications, setReminderNotifications] = useState(false)
  const [pushNotifications, setPushNotifications] = useState(false)
  const [studyReminders, setStudyReminders] = useState(true)
  const [communityUpdates, setCommunityUpdates] = useState(true)
  const [preferencesLoading, setPreferencesLoading] = useState(false)
  
  // Learning preferences
  const [darkMode, setDarkMode] = useState(false)
  const [autoPlayAudio, setAutoPlayAudio] = useState(true)
  const [showHints, setShowHints] = useState(true)
  const [publicProfile, setPublicProfile] = useState(false)

  useEffect(() => {
    fetchProfile()
    fetchPreferences()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      setError(null)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const response = await fetch(API_ENDPOINTS.profile, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch profile: ${response.status}`)
      }

      const data = await response.json()
      const profileData = data.profile || data

      setProfile(profileData)
      
      // Populate form fields
      setFirstName(profileData.first_name || "")
      setLastName(profileData.last_name || "")
      setEmail(profileData.email || "")
      setMobileNo(profileData.mobile_no || "")
      setCountry(profileData.country || "")
      setTimezone(profileData.timezone || "")
      setLanguagesInterested(profileData.languages_interested || [])
      setLearningGoals(profileData.learning_goals || [])
      
      // Set image preview if image_url exists
      if (profileData.image_url) {
        setImagePreview(profileData.image_url)
      }

    } catch (err) {
      console.error('Error fetching profile:', err)
      setError(err.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const fetchPreferences = async () => {
    try {
      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        return
      }

      const response = await fetch(API_ENDPOINTS.preferences, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.status === 404) {
        return
      }

      if (response.ok) {
        const data = await response.json()
        const preferences = data.preferences || data || {}
        
        if (preferences.email_notifications !== undefined) {
          setEmailNotifications(preferences.email_notifications)
        }
        if (preferences.community_notifications !== undefined) {
          setCommunityNotifications(preferences.community_notifications)
        }
        if (preferences.reminder_notifications !== undefined) {
          setReminderNotifications(preferences.reminder_notifications)
        }
        if (preferences.push_notifications !== undefined) {
          setPushNotifications(preferences.push_notifications)
        }
        if (preferences.study_reminders !== undefined) {
          setStudyReminders(preferences.study_reminders)
        }
        if (preferences.community_updates !== undefined) {
          setCommunityUpdates(preferences.community_updates)
        }
        if (preferences.dark_mode !== undefined) {
          setDarkMode(preferences.dark_mode)
        }
        if (preferences.auto_play_audio !== undefined) {
          setAutoPlayAudio(preferences.auto_play_audio)
        }
        if (preferences.show_hints !== undefined) {
          setShowHints(preferences.show_hints)
        }
        if (preferences.public_profile !== undefined) {
          setPublicProfile(preferences.public_profile)
        }
      }
    } catch (err) {
      console.error('Error fetching preferences:', err)
    }
  }

  const handleUpdateProfile = async () => {
    try {
      setError(null)
      setSuccess(null)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const response = await fetch(API_ENDPOINTS.updateProfile, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          mobile_no: mobileNo,
          country: country,
          timezone: timezone,
          languages_interested: languagesInterested,
          learning_goals: learningGoals
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || errorData.message || 'Failed to update profile')
      }

      const data = await response.json()
      setProfile(data.profile || data)
      setIsEditing(false)
      setSuccess('Profile updated successfully!')
      setTimeout(() => setSuccess(null), 3000)

    } catch (err) {
      console.error('Error updating profile:', err)
      setError(err.message || 'Failed to update profile')
    }
  }

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file')
        return
      }
      
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB')
        return
      }

      setImageFile(file)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUploadImage = async () => {
    if (!imageFile) {
      setError('Please select an image file')
      return
    }

    try {
      setError(null)
      setSuccess(null)
      setImageLoading(true)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const formData = new FormData()
      formData.append('file', imageFile) // Changed from 'image' to 'file'

      const response = await fetch(API_ENDPOINTS.uploadImage, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData
      })

      if (!response.ok) {
        let errorMessage = 'Failed to upload image'
        try {
          const contentType = response.headers.get('content-type')
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json()
            if (errorData.detail) {
              if (Array.isArray(errorData.detail)) {
                errorMessage = errorData.detail.map(err => err.msg || err.message || JSON.stringify(err)).join(', ')
              } else {
                errorMessage = errorData.detail
              }
            } else if (errorData.code) {
              // Handle PostgREST errors first (they have code)
              if (errorData.code === 'PGRST204') {
                errorMessage = 'Server configuration error. Please contact support.'
              } else if (errorData.message) {
                // Check if message contains schema/column errors
                if (errorData.message.includes('schema cache') || errorData.message.includes('column') || errorData.message.includes('updated_at')) {
                  errorMessage = 'Server configuration error. Please contact support or try again later.'
                } else {
                  errorMessage = errorData.message
                }
              } else {
                errorMessage = `Server error: ${errorData.code}`
              }
            } else if (errorData.message) {
              errorMessage = errorData.message
              // Handle database schema errors more gracefully
              if (errorData.message.includes('schema cache') || errorData.message.includes('column') || errorData.message.includes('updated_at')) {
                errorMessage = 'Server configuration error. Please contact support or try again later.'
              }
            } else if (errorData.error) {
              errorMessage = errorData.error
            }
          } else {
            const text = await response.text()
            errorMessage = text || `Server error: ${response.status} ${response.statusText}`
          }
        } catch (parseError) {
          console.error('Error parsing error response:', parseError)
          errorMessage = `Server error: ${response.status} ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      const updatedProfile = data.profile || data
      setProfile(updatedProfile)
      if (updatedProfile.image_url) {
        setImagePreview(updatedProfile.image_url)
      }
      setImageFile(null)
      setShowImageUpload(false)
      setSuccess('Image uploaded successfully!')
      setTimeout(() => setSuccess(null), 3000)

    } catch (err) {
      console.error('Error uploading image:', err)
      setError(err.message || 'Failed to upload image')
    } finally {
      setImageLoading(false)
    }
  }

  const handleUpdateImage = async () => {
    if (!imageFile) {
      setError('Please select an image file')
      return
    }

    try {
      setError(null)
      setSuccess(null)
      setImageLoading(true)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const formData = new FormData()
      formData.append('file', imageFile) // Changed from 'image' to 'file'

      const response = await fetch(API_ENDPOINTS.updateImage, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData
      })

      if (!response.ok) {
        let errorMessage = 'Failed to update image'
        try {
          const contentType = response.headers.get('content-type')
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json()
            if (errorData.detail) {
              if (Array.isArray(errorData.detail)) {
                errorMessage = errorData.detail.map(err => err.msg || err.message || JSON.stringify(err)).join(', ')
              } else {
                errorMessage = errorData.detail
              }
            } else if (errorData.code) {
              // Handle PostgREST errors first (they have code)
              if (errorData.code === 'PGRST204') {
                errorMessage = 'Server configuration error. Please contact support.'
              } else if (errorData.message) {
                // Check if message contains schema/column errors
                if (errorData.message.includes('schema cache') || errorData.message.includes('column') || errorData.message.includes('updated_at')) {
                  errorMessage = 'Server configuration error. Please contact support or try again later.'
                } else {
                  errorMessage = errorData.message
                }
              } else {
                errorMessage = `Server error: ${errorData.code}`
              }
            } else if (errorData.message) {
              errorMessage = errorData.message
              // Handle database schema errors more gracefully
              if (errorData.message.includes('schema cache') || errorData.message.includes('column') || errorData.message.includes('updated_at')) {
                errorMessage = 'Server configuration error. Please contact support or try again later.'
              }
            } else if (errorData.error) {
              errorMessage = errorData.error
            }
          } else {
            const text = await response.text()
            errorMessage = text || `Server error: ${response.status} ${response.statusText}`
          }
        } catch (parseError) {
          console.error('Error parsing error response:', parseError)
          errorMessage = `Server error: ${response.status} ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      const updatedProfile = data.profile || data
      setProfile(updatedProfile)
      if (updatedProfile.image_url) {
        setImagePreview(updatedProfile.image_url)
      }
      setImageFile(null)
      setShowImageUpload(false)
      setSuccess('Image updated successfully!')
      setTimeout(() => setSuccess(null), 3000)

    } catch (err) {
      console.error('Error updating image:', err)
      setError(err.message || 'Failed to update image')
    } finally {
      setImageLoading(false)
    }
  }

  const handleDeleteImage = async () => {
    if (!window.confirm('Are you sure you want to delete your profile picture?')) {
      return
    }

    try {
      setError(null)
      setSuccess(null)
      setImageLoading(true)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const response = await fetch(API_ENDPOINTS.deleteImage, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        let errorMessage = 'Failed to delete image'
        try {
          const errorData = await response.json()
          if (errorData.detail) {
            if (Array.isArray(errorData.detail)) {
              errorMessage = errorData.detail.map(err => err.msg || err.message || JSON.stringify(err)).join(', ')
            } else {
              errorMessage = errorData.detail
            }
          } else if (errorData.message) {
            errorMessage = errorData.message
          } else if (errorData.error) {
            errorMessage = errorData.error
          }
        } catch (parseError) {
          errorMessage = `Server error: ${response.status} ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      const data = await response.json()
      const updatedProfile = data.profile || data
      setProfile(updatedProfile)
      setImagePreview(null)
      setImageFile(null)
      setShowImageUpload(false)
      setSuccess('Image deleted successfully!')
      setTimeout(() => setSuccess(null), 3000)

    } catch (err) {
      console.error('Error deleting image:', err)
      setError(err.message || 'Failed to delete image')
    } finally {
      setImageLoading(false)
    }
  }

  const handleChangePassword = () => {
    router.push('/forget_password')
  }

  const handleSavePreferences = async (showSuccess = true) => {
    try {
      setError(null)
      if (showSuccess) {
        setSuccess(null)
      }
      setPreferencesLoading(true)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const preferencesPayload = {
        email_notifications: emailNotifications,
        community_notifications: communityNotifications,
        reminder_notifications: reminderNotifications,
        push_notifications: pushNotifications,
        study_reminders: studyReminders,
        community_updates: communityUpdates,
        dark_mode: darkMode,
        auto_play_audio: autoPlayAudio,
        show_hints: showHints,
        public_profile: publicProfile
      }

      let response = await fetch(API_ENDPOINTS.preferences, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(preferencesPayload)
      })

      if (response.status === 404) {
        response = await fetch(API_ENDPOINTS.preferences, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(preferencesPayload)
        })
      }

      if (!response.ok) {
        let errorMessage = 'Failed to save preferences'
        try {
          const contentType = response.headers.get('content-type')
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json()
            if (errorData.detail) {
              if (Array.isArray(errorData.detail)) {
                errorMessage = errorData.detail.map(err => err.msg || err.message || JSON.stringify(err)).join(', ')
              } else {
                errorMessage = errorData.detail
              }
            } else if (errorData.code) {
              // Handle PostgREST errors first (they have code)
              if (errorData.code === 'PGRST204') {
                errorMessage = 'Server configuration error. Please contact support.'
              } else if (errorData.message) {
                // Check if message contains schema/column errors
                if (errorData.message.includes('schema cache') || errorData.message.includes('column') || errorData.message.includes('updated_at')) {
                  errorMessage = 'Server configuration error. Please contact support or try again later.'
                } else {
                  errorMessage = errorData.message
                }
              } else {
                errorMessage = `Server error: ${errorData.code}`
              }
            } else if (errorData.message) {
              errorMessage = errorData.message
              // Handle database schema errors more gracefully
              if (errorData.message.includes('schema cache') || errorData.message.includes('column') || errorData.message.includes('updated_at')) {
                errorMessage = 'Server configuration error. Please contact support or try again later.'
              }
            } else if (errorData.error) {
              errorMessage = errorData.error
            }
          }
        } catch (parseError) {
          console.error('Error parsing error response:', parseError)
        }
        throw new Error(errorMessage)
      }

      if (showSuccess) {
        setSuccess('Preferences saved successfully!')
        setTimeout(() => setSuccess(null), 3000)
      }

    } catch (err) {
      console.error('Error saving preferences:', err)
      setError(err.message || 'Failed to save preferences')
      throw err
    } finally {
      setPreferencesLoading(false)
    }
  }

  const [preferencesDebounceTimer, setPreferencesDebounceTimer] = useState(null)
  const [isAutoSaving, setIsAutoSaving] = useState(false)
  
  useEffect(() => {
    return () => {
      if (preferencesDebounceTimer) {
        clearTimeout(preferencesDebounceTimer)
      }
    }
  }, [preferencesDebounceTimer])
  
  const handlePreferenceChange = async (setter, value, autoSave = true) => {
    setter(value)
    
    if (autoSave) {
      if (preferencesDebounceTimer) {
        clearTimeout(preferencesDebounceTimer)
      }
      
      setIsAutoSaving(true)
      
      const timer = setTimeout(async () => {
        try {
          await handleSavePreferences(false)
        } catch (err) {
          console.error('Auto-save failed:', err)
        } finally {
          setIsAutoSaving(false)
        }
      }, 1500)
      
      setPreferencesDebounceTimer(timer)
    }
  }

  const getInitials = (firstName, lastName) => {
    const first = firstName?.charAt(0)?.toUpperCase() || ''
    const last = lastName?.charAt(0)?.toUpperCase() || ''
    return first + last || 'U'
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error && !profile) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <p className="mt-4 text-lg font-semibold text-gray-900">Failed to load profile</p>
          <p className="mt-2 text-sm text-gray-600">{error}</p>
          <Button 
            onClick={fetchProfile}
            className="mt-4 bg-blue-600 hover:bg-blue-700"
          >
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-6">
      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border-l-4 border-blue-400 text-green-800 px-4 py-3 rounded-lg flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{success}</span>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Profile Header Card */}
      <Card className="border-0 shadow-2xl bg-gradient-to-br from-emerald-50 via-blue-50 to-indigo-50 overflow-hidden relative">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-emerald-100/30 to-blue-200/30 rounded-full blur-3xl -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-br from-indigo-100/30 to-purple-200/30 rounded-full blur-3xl -ml-24 -mb-24"></div>
        
        <CardContent className="p-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar Section */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-400 via-blue-500 to-indigo-600 rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
              <Avatar className="w-32 h-32 border-4 border-white shadow-2xl relative z-10 ring-4 ring-emerald-200/50">
                {(imagePreview || profile?.image_url) ? (
                  <AvatarImage src={imagePreview || profile?.image_url} className="object-cover" />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-emerald-500 via-blue-500 to-indigo-600 text-white text-3xl font-bold">
                  {getInitials(profile?.first_name, profile?.last_name)}
                </AvatarFallback>
              </Avatar>
              
              {/* Hover overlay */}
              <div 
                className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-600/80 to-blue-600/80 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center cursor-pointer z-20 shadow-xl"
                onClick={() => setShowImageUpload(!showImageUpload)}
              >
                <Camera className="w-8 h-8 text-white animate-pulse" />
              </div>
              
              {/* Status indicator */}
              <div className="absolute bottom-2 right-2 w-5 h-5 bg-green-500 border-4 border-white rounded-full z-20 shadow-lg"></div>
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'User' : 'Loading...'}
                </h1>
              </div>
              <div className="flex items-center gap-2 mb-3 justify-center md:justify-start">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <p className="text-lg text-gray-700 font-medium">
                  {profile?.email || ''}
                </p>
              </div>
              {profile?.languages_interested && profile.languages_interested.length > 0 && (
                <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-3">
                  {profile.languages_interested.map((lang, idx) => (
                    <span key={idx} className="px-4 py-1.5 bg-gradient-to-r from-emerald-100 to-blue-100 text-emerald-700 rounded-full text-sm font-semibold shadow-sm border border-emerald-200/50 hover:scale-105 transition-transform">
                      {lang}
                    </span>
                  ))}
                </div>
              )}
              {profile?.country && (
                <div className="flex items-center gap-2 justify-center md:justify-start">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  <p className="text-sm font-medium text-gray-600">{profile.country}</p>
                </div>
              )}
            </div>

            {/* Edit Button */}
            <Button 
              onClick={() => setIsEditing(!isEditing)}
              className={`${isEditing 
                ? 'bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800' 
                : 'bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700'
              } shadow-xl hover:shadow-2xl transition-all duration-300 text-white font-semibold px-6 py-6 rounded-xl`}
            >
              {isEditing ? (
                <>
                  <X className="w-5 h-5 mr-2" />
                  Cancel
                </>
              ) : (
                <>
                  <User className="w-5 h-5 mr-2" />
                  Edit Profile
                </>
              )}
            </Button>
          </div>

          {/* Image Upload Section */}
          {showImageUpload && (
            <div className="mt-6 p-4 bg-white rounded-lg border-2 border-dashed border-gray-300 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="text-center space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                  id="image-upload-input"
                />
                
                {!imageFile ? (
                  <label htmlFor="image-upload-input" className="cursor-pointer">
                    <div className="flex flex-col items-center gap-2 p-6 hover:bg-gray-50 rounded-lg transition-colors">
                      <Upload className="w-12 h-12 text-gray-400" />
                      <p className="text-sm font-medium text-gray-700">Click to select an image</p>
                      <p className="text-xs text-gray-500">PNG, JPG up to 5MB</p>
                    </div>
                  </label>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="font-medium">{imageFile.name}</span>
                    </div>
                    
                    <div className="flex gap-3 justify-center">
                      <Button
                        onClick={profile?.image_url ? handleUpdateImage : handleUploadImage}
                        disabled={imageLoading}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        {imageLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {profile?.image_url ? 'Updating...' : 'Uploading...'}
                          </>
                        ) : (
                          <>
                            <Upload className="w-4 h-4 mr-2" />
                            {profile?.image_url ? 'Update Image' : 'Upload Image'}
                          </>
                        )}
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={() => {
                          setShowImageUpload(false)
                          setImageFile(null)
                          setImagePreview(profile?.image_url || null)
                        }}
                        disabled={imageLoading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
                
                {profile?.image_url && !imageFile && (
                  <Button
                    variant="outline"
                    onClick={handleDeleteImage}
                    disabled={imageLoading}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    {imageLoading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 mr-2" />
                    )}
                    Delete Current Image
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="account" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 max-w-2xl mx-auto h-14 bg-gradient-to-r from-gray-100 to-gray-50 p-1.5 rounded-xl shadow-lg border border-gray-200">
          <TabsTrigger value="account" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg font-semibold transition-all duration-300">
            <User className="w-5 h-5" />
            <span className="hidden sm:inline">Account</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg font-semibold transition-all duration-300">
            <Bell className="w-5 h-5" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="preferences" className="flex items-center gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-blue-600 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg font-semibold transition-all duration-300">
            <Settings className="w-5 h-5" />
            <span className="hidden sm:inline">Preferences</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="space-y-6">
          <Card className="border-0 shadow-2xl bg-white overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600 h-2"></div>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-emerald-100 to-blue-100 rounded-xl">
                    <User className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Account Settings</h2>
                </div>
                {isEditing && (
                  <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold border border-emerald-200">
                    ✏️ Editing Mode
                  </span>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="first-name" className="text-sm font-semibold text-gray-700">First Name</Label>
                      <Input 
                        id="first-name" 
                        type="text" 
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter first name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="last-name" className="text-sm font-semibold text-gray-700">Last Name</Label>
                      <Input 
                        id="last-name" 
                        type="text" 
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter last name"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-semibold text-gray-700">Email</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={email}
                      disabled
                      className="bg-gray-50 border-gray-200 text-gray-500 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Email cannot be changed
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="mobile" className="text-sm font-semibold text-gray-700">Mobile Number</Label>
                      <Input 
                        id="mobile" 
                        type="tel" 
                        value={mobileNo}
                        onChange={(e) => setMobileNo(e.target.value)}
                        className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        placeholder="+1 234 567 8900"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="country" className="text-sm font-semibold text-gray-700">Country</Label>
                      <Input 
                        id="country" 
                        type="text" 
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        placeholder="United States"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timezone" className="text-sm font-semibold text-gray-700">Timezone</Label>
                    <Input 
                      id="timezone" 
                      type="text" 
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                      placeholder="America/New_York"
                    />
                  </div>

                  <Button 
                    className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 shadow-xl hover:shadow-2xl transition-all duration-300 text-white font-semibold w-full sm:w-auto px-8 py-6 rounded-xl"
                    onClick={handleUpdateProfile}
                  >
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                  </Button>
                </div>
              ) : (
                <div className="space-y-4 bg-gray-50 rounded-lg p-5">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Email</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1">{email || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Mobile</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1">{mobileNo || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Country</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1">{country || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Timezone</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1">{timezone || 'Not set'}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-8 border-t-2 border-gradient-to-r from-emerald-200 to-blue-200">
                <div className="bg-gradient-to-br from-emerald-50 via-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-emerald-200/50 shadow-lg">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-xl shadow-lg">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">Change Password</h3>
                      <p className="text-sm text-gray-600 mt-1">Secure your account with a new password</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <Lock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-gray-900 mb-1">OTP-Based Password Change</p>
                          <p className="text-xs text-gray-600">We'll send an OTP to your registered email for secure password change. No need to remember your current password!</p>
                        </div>
                      </div>

                      <Button 
                        className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 shadow-xl hover:shadow-2xl transition-all duration-300 text-white font-semibold w-full py-6 rounded-xl text-lg"
                        onClick={handleChangePassword}
                      >
                        <Lock className="w-5 h-5 mr-2" />
                        Change Password with OTP
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="border-0 shadow-2xl bg-white overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600 h-2"></div>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-emerald-100 to-blue-100 rounded-xl">
                    <Bell className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Notification Settings</h2>
                </div>
                {isAutoSaving && (
                  <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold border border-blue-200 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Auto-saving...
                  </span>
                )}
              </div>

              <div className="space-y-1 mb-6">
                <p className="text-sm text-gray-600 font-medium">Manage how you receive notifications and updates.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <Mail className="w-5 h-5 text-emerald-600" />
                      Email Notifications
                    </h3>
                    <p className="text-sm text-gray-600">Receive updates and news via email</p>
                  </div>
                  <Switch 
                    checked={emailNotifications}
                    onCheckedChange={(checked) => handlePreferenceChange(setEmailNotifications, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <Bell className="w-5 h-5 text-blue-600" />
                      Push Notifications
                    </h3>
                    <p className="text-sm text-gray-600">Get real-time browser notifications</p>
                  </div>
                  <Switch 
                    checked={pushNotifications}
                    onCheckedChange={(checked) => handlePreferenceChange(setPushNotifications, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                      Study Reminders
                    </h3>
                    <p className="text-sm text-gray-600">Daily reminders to practice and learn</p>
                  </div>
                  <Switch 
                    checked={studyReminders}
                    onCheckedChange={(checked) => handlePreferenceChange(setStudyReminders, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <User className="w-5 h-5 text-purple-600" />
                      Community Updates
                    </h3>
                    <p className="text-sm text-gray-600">New posts, discussions, and activities</p>
                  </div>
                  <Switch 
                    checked={communityUpdates}
                    onCheckedChange={(checked) => handlePreferenceChange(setCommunityUpdates, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>
              </div>

              <div className="pt-6 flex gap-3">
                <Button 
                  className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 shadow-xl hover:shadow-2xl transition-all duration-300 text-white font-semibold px-8 py-6 rounded-xl"
                  onClick={() => handleSavePreferences(true)}
                  disabled={preferencesLoading}
                >
                  {preferencesLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-2" />
                      Save Settings
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card className="border-0 shadow-2xl bg-white overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600 h-2"></div>
            <CardContent className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-gradient-to-br from-emerald-100 to-blue-100 rounded-xl">
                    <Settings className="w-6 h-6 text-emerald-600" />
                  </div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">Learning Preferences</h2>
                </div>
                {isAutoSaving && (
                  <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold border border-blue-200 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Auto-saving...
                  </span>
                )}
              </div>

              <div className="space-y-1 mb-6">
                <p className="text-sm text-gray-600 font-medium">Customize your learning experience and interface.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <span className="text-2xl">🌙</span>
                      Dark Mode
                    </h3>
                    <p className="text-sm text-gray-600">Switch to dark theme for better viewing</p>
                  </div>
                  <Switch 
                    checked={darkMode}
                    onCheckedChange={(checked) => handlePreferenceChange(setDarkMode, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <span className="text-2xl">🔊</span>
                      Auto-play Audio
                    </h3>
                    <p className="text-sm text-gray-600">Automatically play pronunciation guides</p>
                  </div>
                  <Switch 
                    checked={autoPlayAudio}
                    onCheckedChange={(checked) => handlePreferenceChange(setAutoPlayAudio, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <span className="text-2xl">💡</span>
                      Show Hints
                    </h3>
                    <p className="text-sm text-gray-600">Display helpful hints during exercises</p>
                  </div>
                  <Switch 
                    checked={showHints}
                    onCheckedChange={(checked) => handlePreferenceChange(setShowHints, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-5 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl hover:shadow-lg transition-all duration-300 border border-gray-200 hover:border-emerald-300">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-1.5 flex items-center gap-2">
                      <span className="text-2xl">👥</span>
                      Public Profile
                    </h3>
                    <p className="text-sm text-gray-600">Make your profile visible to other learners</p>
                  </div>
                  <Switch 
                    checked={publicProfile}
                    onCheckedChange={(checked) => handlePreferenceChange(setPublicProfile, checked)}
                    className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-emerald-500 data-[state=checked]:to-blue-600"
                  />
                </div>
              </div>

              <div className="pt-6 flex gap-3">
                <Button 
                  className="bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 shadow-xl hover:shadow-2xl transition-all duration-300 text-white font-semibold px-8 py-6 rounded-xl"
                  onClick={() => handleSavePreferences(true)}
                  disabled={preferencesLoading}
                >
                  {preferencesLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-2" />
                      Save Preferences
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}