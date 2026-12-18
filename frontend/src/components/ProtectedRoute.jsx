import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('token')
  const storedUser = localStorage.getItem('user')
  
  if (!token) {
    return <Navigate to="/login" replace />
  }
  
  const user = storedUser ? JSON.parse(storedUser) : null
  
  // Force password change redirect
  if (user?.mustChangePassword && window.location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />
  }
  
  // Role-based access control
  if (allowedRoles && user?.role && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }
  
  return children
}
