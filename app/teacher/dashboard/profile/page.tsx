"use client"

import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { 
  User, 
  Settings, 
  Loader2, 
  AlertCircle, 
  CheckCircle, 
  Camera, 
  Upload, 
  Trash2, 
  Save,
  DollarSign,
  Award,
  Shield,
  Bell,
  Eye,
  X
} from "lucide-react"

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL

const API_ENDPOINTS = {
  profile: `${API_BASE_URL}/profile/me`,
  updateProfile: `${API_BASE_URL}/profile/update`,
  uploadImage: `${API_BASE_URL}/profile/upload-image`,
  updateImage: `${API_BASE_URL}/profile/update-image`,
  deleteImage: `${API_BASE_URL}/profile/delete-image`,
  changePassword: `${API_BASE_URL}/auth/change-password`,
  preferences: `${API_BASE_URL}/api/teacher/preferences`,
}

export default function ProfileSettingsPage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [isEditing, setIsEditing] = useState(false)

  // Profile fields
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [mobileNo, setMobileNo] = useState("")
  const [timezone, setTimezone] = useState("")
  const [bio, setBio] = useState("")
  const [availability, setAvailability] = useState("")
  const [languagesMastered, setLanguagesMastered] = useState([])
  const [teachingExperience, setTeachingExperience] = useState(0)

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

  // Preferences
  const [emailNotifications, setEmailNotifications] = useState(true)
  const [inAppNotifications, setInAppNotifications] = useState(true)
  const [smsNotifications, setSmsNotifications] = useState(false)
  const [publicProfile, setPublicProfile] = useState(true)
  const [preferencesLoading, setPreferencesLoading] = useState(false)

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
        method: 'GET',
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
      setMobileNo(profileData.mobile_no || "")
      setTimezone(profileData.timezone || "")
      setLanguagesMastered(profileData.languages_mastered || [])
      setTeachingExperience(profileData.teaching_experience || 0)
      setBio(profileData.bio || "Passionate and experienced language instructor with a focus on creating immersive and engaging learning experiences.")
      setAvailability(profileData.availability || "Mon-Fri, 9 AM - 5 PM")
      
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
      
      if (!accessToken) return

      const response = await fetch(API_ENDPOINTS.preferences, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        const preferences = data.preferences || data || {}
        
        if (preferences.email_notifications !== undefined) {
          setEmailNotifications(preferences.email_notifications)
        }
        if (preferences.in_app_notifications !== undefined) {
          setInAppNotifications(preferences.in_app_notifications)
        }
        if (preferences.sms_notifications !== undefined) {
          setSmsNotifications(preferences.sms_notifications)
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
          timezone: timezone,
          bio: bio,
          availability: availability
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
      formData.append('file', imageFile)

      const response = await fetch(API_ENDPOINTS.uploadImage, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || errorData.message || 'Failed to upload image')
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
      formData.append('file', imageFile)

      const response = await fetch(API_ENDPOINTS.updateImage, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || errorData.message || 'Failed to update image')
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
        const errorData = await response.json()
        throw new Error(errorData.detail || errorData.message || 'Failed to delete image')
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

  const handleChangePassword = async () => {
    try {
      setError(null)
      setSuccess(null)
      setPasswordLoading(true)

      if (newPassword !== confirmPassword) {
        throw new Error('New passwords do not match')
      }

      if (newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters long')
      }

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const response = await fetch(API_ENDPOINTS.changePassword, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || errorData.message || 'Failed to change password')
      }

      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setSuccess('Password changed successfully!')
      setTimeout(() => setSuccess(null), 3000)

    } catch (err) {
      console.error('Error changing password:', err)
      setError(err.message || 'Failed to change password')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleSavePreferences = async () => {
    try {
      setError(null)
      setSuccess(null)
      setPreferencesLoading(true)

      const accessToken = localStorage.getItem('access_token') || localStorage.getItem('authToken')
      
      if (!accessToken) {
        throw new Error('Authentication required. Please login again.')
      }

      const preferencesPayload = {
        email_notifications: emailNotifications,
        in_app_notifications: inAppNotifications,
        sms_notifications: smsNotifications,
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
        const errorData = await response.json()
        throw new Error(errorData.detail || errorData.message || 'Failed to save preferences')
      }

      setSuccess('Preferences saved successfully!')
      setTimeout(() => setSuccess(null), 3000)

    } catch (err) {
      console.error('Error saving preferences:', err)
      setError(err.message || 'Failed to save preferences')
    } finally {
      setPreferencesLoading(false)
    }
  }

  const getInitials = (firstName, lastName) => {
    const first = firstName?.charAt(0)?.toUpperCase() || ''
    const last = lastName?.charAt(0)?.toUpperCase() || ''
    return first + last || 'T'
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-600" />
          <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    )
  }

  if (error && !profile) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
          <p className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">Failed to load profile</p>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{error}</p>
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
    <div className="max-w-6xl mx-auto space-y-6 p-6">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Profile & Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your teaching profile and preferences</p>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-400 text-green-800 px-4 py-3 rounded-lg flex items-center gap-3 shadow-sm">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{success}</span>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 text-red-800 px-4 py-3 rounded-lg flex items-center gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Profile Header Card */}
      <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-blue-50">
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            {/* Avatar Section */}
            <div className="relative group">
              <Avatar className="w-32 h-32 border-4 border-white shadow-xl">
                {(imagePreview || profile?.image_url) ? (
                  <AvatarImage src={imagePreview || profile?.image_url} className="object-cover" />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white text-3xl font-bold">
                  {getInitials(profile?.first_name, profile?.last_name)}
                </AvatarFallback>
              </Avatar>
              
              <div 
                className="absolute inset-0 rounded-full bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer"
                onClick={() => setShowImageUpload(!showImageUpload)}
              >
                <Camera className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {profile ? `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Teacher' : 'Loading...'}
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-3">Language Instructor</p>
              
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                {profile?.languages_mastered && profile.languages_mastered.length > 0 && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    <Award className="w-4 h-4" />
                    <span>{profile.languages_mastered.join(', ')}</span>
                  </div>
                )}
                {profile?.teaching_experience !== undefined && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                    <span>{profile.teaching_experience} years experience</span>
                  </div>
                )}
              </div>
            </div>

            <Button 
              onClick={() => setIsEditing(!isEditing)}
              className={`${isEditing ? 'bg-gray-600 hover:bg-gray-700' : 'bg-blue-600 hover:bg-blue-700'} shadow-md`}
            >
              {isEditing ? (
                <>
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </>
              ) : (
                <>
                  <User className="w-4 h-4 mr-2" />
                  Edit Profile
                </>
              )}
            </Button>
          </div>

          {/* Image Upload Section */}
          {showImageUpload && (
            <div className="mt-6 p-4 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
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
                      <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click to select an image</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">PNG, JPG up to 5MB</p>
                    </div>
                  </label>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400">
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
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto h-12 bg-gray-100 p-1 rounded-lg">
          <TabsTrigger value="profile" className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:shadow-sm rounded-md">
            <User className="w-4 h-4" />
            <span>Teacher Profile</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 data-[state=active]:shadow-sm rounded-md">
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </TabsTrigger>
        </TabsList>

        {/* Teacher Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6 space-y-8">
              {/* Personal Information */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  👤 Personal Information
                </h3>
                
                {isEditing ? (
                  <div className="space-y-5">
                    <div className="grid md:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">First Name</Label>
                        <Input 
                          id="firstName" 
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-sm font-semibold text-gray-700 dark:text-gray-300">Last Name</Label>
                        <Input 
                          id="lastName" 
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-sm font-semibold text-gray-700">Phone</Label>
                        <Input 
                          id="phone" 
                          type="tel" 
                          value={mobileNo}
                          onChange={(e) => setMobileNo(e.target.value)}
                          className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="timezone" className="text-sm font-semibold text-gray-700">Timezone</Label>
                        <Input 
                          id="timezone" 
                          value={timezone}
                          onChange={(e) => setTimezone(e.target.value)}
                          className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                      <Button onClick={handleUpdateProfile} className="bg-blue-600 hover:bg-blue-700">
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4 bg-gray-50 rounded-lg p-5">
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Phone</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1">{mobileNo || 'Not set'}</p>
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Timezone</Label>
                      <p className="text-sm font-medium text-gray-900 mt-1">{timezone || 'Not set'}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Professional Information */}
              <div className="space-y-4 pt-6 border-t">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  🎓 Professional Information
                </h3>
                
                <div className="grid md:grid-cols-2 gap-4 bg-gray-50 rounded-lg p-5">
                  <div>
                    <Label className="text-xs font-semibold text-gray-500 uppercase">Languages Mastered</Label>
                    <p className="text-sm font-medium text-gray-900 mt-1">{languagesMastered?.join(', ') || 'Not specified'}</p>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-gray-500 uppercase">Teaching Experience</Label>
                    <p className="text-sm font-medium text-gray-900 mt-1">{teachingExperience} years</p>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-gray-500 uppercase">Role</Label>
                    <p className="text-sm font-medium text-gray-900 mt-1">{profile?.role || 'Teacher'}</p>
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-gray-500 uppercase">Role Type</Label>
                    <p className="text-sm font-medium text-gray-900 mt-1">{profile?.role_type || 'N/A'}</p>
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="bio" className="text-sm font-semibold text-gray-700">Bio</Label>
                      <Textarea 
                        id="bio" 
                        rows={5} 
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        placeholder="Tell students about your teaching philosophy..."
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="availability" className="text-sm font-semibold text-gray-700">Availability</Label>
                      <Input 
                        id="availability" 
                        value={availability}
                        onChange={(e) => setAvailability(e.target.value)}
                        className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., Mon-Fri, 9 AM - 5 PM PST"
                      />
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                      <Button onClick={handleUpdateProfile} className="bg-blue-600 hover:bg-blue-700">
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Bio</Label>
                      <p className="text-sm text-gray-700 mt-2 leading-relaxed">{bio}</p>
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-gray-500 uppercase">Availability</Label>
                      <p className="text-sm text-gray-700 mt-2">{availability}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Teacher Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          {/* Account Settings Card */}
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6 space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Account Settings
              </h3>

              {/* Password Change */}
              <div className="space-y-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="current-password" className="text-sm font-semibold text-gray-700">Current Password</Label>
                  <Input
                    id="current-password"
                    type="password"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-password" className="text-sm font-semibold text-gray-700">New Password</Label>
                  <Input
                    id="new-password"
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password" className="text-sm font-semibold text-gray-700">Confirm New Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <Button 
                  onClick={handleChangePassword}
                  disabled={passwordLoading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {passwordLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Changing...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Change Password
                    </>
                  )}
                </Button>
              </div>

              {/* Two-Factor Authentication */}
              <div className="pt-6 border-t space-y-4">
                <div>
                  <Label htmlFor="2fa" className="text-sm font-semibold text-gray-700">Two-Factor Authentication</Label>
                  <div className="flex items-center gap-3 mt-2">
                    <Switch id="2fa" className="data-[state=checked]:bg-blue-600" />
                    <span className="text-sm text-gray-600">Enable 2FA for added security</span>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-semibold text-gray-700">Connected Accounts</Label>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">No accounts connected</p>
                    <Button variant="outline" size="sm" className="mt-2">Connect Account</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings Card */}
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6 space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Preferences
              </h3>

              <div className="space-y-5">
                <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">Email Notifications</h4>
                    <p className="text-sm text-gray-600">Receive updates about classes and students</p>
                  </div>
                  <Switch 
                    checked={emailNotifications}
                    onCheckedChange={setEmailNotifications}
                    className="data-[state=checked]:bg-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">In-App Notifications</h4>
                    <p className="text-sm text-gray-600">Get notified about platform activities</p>
                  </div>
                  <Switch 
                    checked={inAppNotifications}
                    onCheckedChange={setInAppNotifications}
                    className="data-[state=checked]:bg-blue-600"
                  />
                </div>

                <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">SMS Notifications</h4>
                    <p className="text-sm text-gray-600">Receive text messages for urgent updates</p>
                  </div>
                  <Switch 
                    checked={smsNotifications}
                    onCheckedChange={setSmsNotifications}
                    className="data-[state=checked]:bg-blue-600"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSavePreferences}
                disabled={preferencesLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {preferencesLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Notification Settings
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Payment & Profile Visibility */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Payment Card */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 space-y-6">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Payment & Earnings
                </h3>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="payment-method" className="text-sm font-semibold text-gray-700">Payment Method</Label>
                    <Input 
                      id="payment-method" 
                      placeholder="Add payment method"
                      className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">Earnings Summary</Label>
                    <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200">
                      <p className="text-2xl font-bold text-green-700">$0.00</p>
                      <p className="text-xs text-green-600 mt-1">Total earnings this month</p>
                    </div>
                  </div>

                  <Button variant="outline" className="w-full">
                    View Detailed Earnings
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Profile Visibility Card */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 space-y-6">
                <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  Profile Visibility
                </h3>

                <div className="space-y-4">
                  <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">Public Profile</h4>
                      <p className="text-sm text-gray-600">Make your profile visible to students</p>
                    </div>
                    <Switch 
                      checked={publicProfile}
                      onCheckedChange={setPublicProfile}
                      className="data-[state=checked]:bg-blue-600"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">Active Sessions</Label>
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-2xl font-bold text-blue-700">0</p>
                      <p className="text-xs text-blue-600 mt-1">Currently active teaching sessions</p>
                    </div>
                  </div>

                  <Button 
                    onClick={handleSavePreferences}
                    disabled={preferencesLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Save Settings
                  </Button>
                </div>

                <div className="pt-4 border-t">
                  <Button 
                    variant="destructive" 
                    className="w-full"
                    onClick={() => {
                      if (window.confirm('Are you sure you want to deactivate your account? This action can be reversed by contacting support.')) {
                        alert('Account deactivation feature - contact support to proceed')
                      }
                    }}
                  >
                    Deactivate Account
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Teaching Preferences Card */}
          <Card className="border-0 shadow-lg">
            <CardContent className="p-6 space-y-6">
              <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Teaching Preferences
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="default-lang" className="text-sm font-semibold text-gray-700">Default Teaching Language</Label>
                  <Input 
                    id="default-lang" 
                    placeholder="e.g., English"
                    className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grading-style" className="text-sm font-semibold text-gray-700">Grading Style</Label>
                  <Input 
                    id="grading-style" 
                    placeholder="e.g., Percentage based"
                    className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comm-method" className="text-sm font-semibold text-gray-700">Preferred Communication</Label>
                  <Input 
                    id="comm-method" 
                    placeholder="e.g., Video calls, Chat"
                    className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="class-visibility" className="text-sm font-semibold text-gray-700">Class Visibility</Label>
                  <Input 
                    id="class-visibility" 
                    placeholder="e.g., Public, Private"
                    className="border-gray-300 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline">Reset to Defaults</Button>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 mr-2" />
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}