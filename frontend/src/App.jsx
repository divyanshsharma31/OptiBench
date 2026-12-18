import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Projects from './pages/Projects'
import Skills from './pages/Skills'
import Matching from './pages/Matching'
import Performance from './pages/Performance'
import ChangePassword from './pages/ChangePassword'
import MyProfile from './pages/MyProfile'
import Chat from './pages/Chat'
import LeaveManagement from './pages/LeaveManagement'
import SkillApprovals from './pages/SkillApprovals'
import Unauthorized from './pages/Unauthorized'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/change-password" element={
          <ProtectedRoute>
            <ChangePassword />
          </ProtectedRoute>
        } />
        <Route path="/unauthorized" element={<Unauthorized />} />
        
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER', 'RESOURCE_MANAGER']}>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="employees" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER', 'RESOURCE_MANAGER']}>
              <Employees />
            </ProtectedRoute>
          } />
          <Route path="projects" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER', 'RESOURCE_MANAGER']}>
              <Projects />
            </ProtectedRoute>
          } />
          <Route path="skills" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER', 'RESOURCE_MANAGER']}>
              <Skills />
            </ProtectedRoute>
          } />
          <Route path="matching" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RESOURCE_MANAGER']}>
              <Matching />
            </ProtectedRoute>
          } />
          <Route path="performance" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'RESOURCE_MANAGER']}>
              <Performance />
            </ProtectedRoute>
          } />
          <Route path="leaves" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER']}>
              <LeaveManagement />
            </ProtectedRoute>
          } />
          <Route path="skill-approvals" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER']}>
              <SkillApprovals />
            </ProtectedRoute>
          } />
          <Route path="my-profile" element={
            <ProtectedRoute allowedRoles={['EMPLOYEE']}>
              <MyProfile />
            </ProtectedRoute>
          } />
          <Route path="chat" element={
            <ProtectedRoute allowedRoles={['ADMIN', 'HR_MANAGER', 'RESOURCE_MANAGER', 'EMPLOYEE']}>
              <Chat />
            </ProtectedRoute>
          } />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
