import { Outlet, Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { Menu, LogOut, LayoutDashboard, Users, Briefcase, Code, Target, TrendingUp, UserCircle, Brain, Sparkles, User, BarChart3, Sun, Moon, Monitor, MessageCircle, Calendar, Award } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'
import { useState, useMemo, useEffect, useCallback } from 'react'
import { chatAPI } from '../lib/api'
import Logo from './Logo'
import AnnouncementsDropdown from './AnnouncementsDropdown'

import logoImg from '../assets/optibench-circle.png'

const ROLE_NAV_MAP = {
  ADMIN: [
    { path: '/', icon: BarChart3, label: 'Dashboard' },
    { path: '/employees', icon: Users, label: 'Employees' },
    { path: '/projects', icon: Briefcase, label: 'Projects' },
    { path: '/skills', icon: Sparkles, label: 'Skills' },
    { path: '/skill-approvals', icon: Award, label: 'Skill Approvals' },
    { path: '/matching', icon: Brain, label: 'AI Matching' },
    { path: '/performance', icon: TrendingUp, label: 'Performance AI' },
    { path: '/leaves', icon: Calendar, label: 'Leaves' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
  ],
  HR_MANAGER: [
    { path: '/', icon: BarChart3, label: 'Dashboard' },
    { path: '/employees', icon: Users, label: 'Employees' },
    { path: '/projects', icon: Briefcase, label: 'Projects' },
    { path: '/skills', icon: Sparkles, label: 'Skills' },
    { path: '/skill-approvals', icon: Award, label: 'Skill Approvals' },
    { path: '/leaves', icon: Calendar, label: 'Leaves' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
  ],
  RESOURCE_MANAGER: [
    { path: '/', icon: BarChart3, label: 'Dashboard' },
    { path: '/employees', icon: Users, label: 'Employees' },
    { path: '/projects', icon: Briefcase, label: 'Projects' },
    { path: '/skills', icon: Sparkles, label: 'Skills' },
    { path: '/matching', icon: Brain, label: 'AI Matching' },
    { path: '/performance', icon: TrendingUp, label: 'Performance AI' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
  ],
  EMPLOYEE: [
    { path: '/my-profile', icon: User, label: 'My Profile' },
    { path: '/chat', icon: MessageCircle, label: 'Chat' },
  ],
}

const ROLE_BADGE = {
  ADMIN: { label: 'Admin', classes: 'bg-purple-100 text-purple-700' },
  HR_MANAGER: { label: 'HR', classes: 'bg-blue-100 text-blue-700' },
  RESOURCE_MANAGER: { label: 'RM', classes: 'bg-teal-100 text-teal-700' },
  EMPLOYEE: { label: 'Employee', classes: 'bg-green-100 text-green-700' },
}

export default function Layout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const storedUser = localStorage.getItem('user')
  const user = storedUser ? JSON.parse(storedUser) : null
  const userEmail = user?.email || 'User'
  const userRole = user?.role || ''

  const navItems = useMemo(() => {
    return ROLE_NAV_MAP[userRole] || ROLE_NAV_MAP.ADMIN
  }, [userRole])

  const roleBadge = ROLE_BADGE[userRole]

  const { theme, setTheme } = useTheme()

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  // Unread chat count
  const [unreadCount, setUnreadCount] = useState(0)
  const loadUnread = useCallback(async () => {
    try {
      const res = await chatAPI.getUnreadCount()
      setUnreadCount(res.data?.count || 0)
    } catch (e) { /* ignore */ }
  }, [])
  useEffect(() => {
    loadUnread()
    const interval = setInterval(loadUnread, 10000)
    return () => clearInterval(interval)
  }, [loadUnread])

  // Redirect EMPLOYEE from index to /my-profile
  if (userRole === 'EMPLOYEE' && location.pathname === '/') {
    return <Navigate to="/my-profile" replace />
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 flex flex-col shrink-0`}>
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <Link to="/" className="flex items-center gap-3">
            <img src={logoImg} alt="OptiBench Logo" className="h-9 w-9 object-contain shrink-0" />
            {sidebarOpen && (
              <div className="min-w-0 flex flex-col">
                <h1 className="font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-700 to-blue-600 truncate">
                  OptiBench
                </h1>
                <p className="text-[10px] uppercase tracking-widest font-semibold text-gray-400 truncate mt-0.5">
                  Intelligence
                </p>
              </div>
            )}
          </Link>
        </div>

        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? 'bg-primary-50 text-primary-700 font-medium dark:bg-primary-900/50 dark:text-primary-300'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'
              } ${!sidebarOpen ? 'justify-center' : ''}`}
            >
              <div className="relative shrink-0">
                <item.icon className="w-5 h-5" />
                {item.path === '/chat' && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] font-bold min-w-[16px] h-4 rounded-full flex items-center justify-center px-1">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </div>
              {sidebarOpen && <span className="text-sm">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 shrink-0">
          <button
            onClick={handleLogout}
            className={`flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-red-600 hover:bg-red-50 transition-colors ${!sidebarOpen ? 'justify-center' : ''}`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 dark:bg-gray-900 transition-colors duration-200">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 shrink-0 dark:bg-gray-900 dark:border-gray-800 transition-colors duration-200">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg dark:hover:bg-gray-800 dark:text-gray-300 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-4">
              <div className="flex items-center bg-gray-100 rounded-lg p-1 dark:bg-gray-800">
                <button
                  onClick={() => setTheme('light')}
                  className={`p-1.5 rounded-md transition-colors ${theme === 'light' ? 'bg-white shadow-sm text-primary-600 dark:bg-gray-700 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                  title="Light Mode"
                >
                  <Sun className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`p-1.5 rounded-md transition-colors ${theme === 'dark' ? 'bg-white shadow-sm text-primary-600 dark:bg-gray-700 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                  title="Dark Mode"
                >
                  <Moon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTheme('system')}
                  className={`p-1.5 rounded-md transition-colors ${theme === 'system' ? 'bg-white shadow-sm text-primary-600 dark:bg-gray-700 dark:text-primary-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                  title="System Default"
                >
                  <Monitor className="w-4 h-4" />
                </button>
              </div>
              <AnnouncementsDropdown />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-800">
                {roleBadge && (
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${roleBadge.classes}`}>
                    {roleBadge.label}
                  </span>
                )}
                <div className="text-sm text-gray-600 dark:text-gray-300">
                  {userEmail}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="mx-auto max-w-7xl w-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
