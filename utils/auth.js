/**
 * Authentication utility functions
 * Handles token validation, expiration checking, and role-based access control
 */

/**
 * Decode JWT token to extract payload
 * @param {string} token - JWT token
 * @returns {object|null} Decoded token payload or null if invalid
 */
export function decodeToken(token) {
  if (!token) return null
  
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    
    const payload = parts[1]
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
    return decoded
  } catch (error) {
    console.error('Error decoding token:', error)
    return null
  }
}

/**
 * Check if token is expired
 * @param {string} token - JWT token
 * @returns {boolean} True if token is expired or invalid
 */
export function isTokenExpired(token) {
  if (!token) return true
  
  const decoded = decodeToken(token)
  if (!decoded || !decoded.exp) return true
  
  // Check if token is expired (exp is in seconds, Date.now() is in milliseconds)
  const currentTime = Math.floor(Date.now() / 1000)
  return decoded.exp < currentTime
}

/**
 * Get user role from token or localStorage
 * @returns {string|null} User role or null if not found
 */
export function getUserRole() {
  if (typeof window === 'undefined') return null
  
  // Try to get role from token
  const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
  if (token) {
    const decoded = decodeToken(token)
    if (decoded && decoded.role) {
      return decoded.role.toLowerCase()
    }
  }
  
  // Fallback to user_data
  try {
    const userData = localStorage.getItem('user_data')
    if (userData) {
      const user = JSON.parse(userData)
      return user.role ? user.role.toLowerCase() : null
    }
  } catch (error) {
    console.error('Error parsing user_data:', error)
  }
  
  return null
}

/**
 * Check if user has required role
 * @param {string} requiredRole - Required role (student, teacher, admin)
 * @returns {boolean} True if user has the required role
 */
export function hasRole(requiredRole) {
  const userRole = getUserRole()
  if (!userRole) return false
  
  const normalizedRequired = requiredRole.toLowerCase()
  const normalizedUser = userRole.toLowerCase()
  
  // Admin can access everything
  if (normalizedUser === 'admin' || normalizedUser === 'super_admin') {
    return true
  }
  
  return normalizedUser === normalizedRequired
}

/**
 * Clear all authentication data
 */
export function clearAuthData() {
  if (typeof window === 'undefined') return
  
  // Clear localStorage
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('authToken')
  localStorage.removeItem('user_data')
  localStorage.removeItem('userData')
  localStorage.removeItem('remember_me')
  
  // Clear sessionStorage
  sessionStorage.removeItem('access_token')
  sessionStorage.removeItem('refresh_token')
  sessionStorage.removeItem('authToken')
  sessionStorage.removeItem('user_data')
  sessionStorage.removeItem('userData')
}

/**
 * Validate token and check if user is authenticated
 * @returns {boolean} True if user is authenticated with valid token
 */
export function isAuthenticated() {
  if (typeof window === 'undefined') return false
  
  const token = localStorage.getItem('access_token') || localStorage.getItem('authToken')
  if (!token) return false
  
  return !isTokenExpired(token)
}

/**
 * Get required role for a path
 * @param {string} pathname - Current pathname
 * @returns {string|null} Required role or null if public route
 */
export function getRequiredRole(pathname) {
  if (!pathname) return null
  
  if (pathname.startsWith('/admin')) {
    return 'admin'
  } else if (pathname.startsWith('/teacher')) {
    return 'teacher'
  } else if (pathname.startsWith('/student')) {
    return 'student'
  }
  
  return null
}

/**
 * Check if route requires authentication
 * @param {string} pathname - Current pathname
 * @returns {boolean} True if route requires authentication
 */
export function requiresAuth(pathname) {
  const publicRoutes = ['/login', '/signup', '/', '/about', '/contactus', '/faqs', '/privacy-policies', '/terms-condition']
  return !publicRoutes.includes(pathname) && !pathname.startsWith('/coming-soon')
}

