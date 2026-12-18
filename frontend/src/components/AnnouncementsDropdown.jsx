import { useState, useEffect, useRef, useMemo } from 'react'
import { Bell, Plus, X, Megaphone, Loader2 } from 'lucide-react'
import { announcementAPI, getApiErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'

export default function AnnouncementsDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [announcements, setAnnouncements] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ title: '', content: '' })
  const [submitting, setSubmitting] = useState(false)
  
  const dropdownRef = useRef(null)

  const user = useMemo(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  }, [])
  
  const canCreate = user?.role === 'ADMIN' || user?.role === 'HR_MANAGER'

  const loadUnreadCount = async () => {
    try {
      const res = await announcementAPI.getUnreadCount()
      setUnreadCount(res.data.count || 0)
    } catch (err) {
      console.error('Failed to load unread announcements count:', err)
    }
  }

  const loadAnnouncements = async () => {
    setLoading(true)
    try {
      const res = await announcementAPI.getAnnouncements()
      setAnnouncements(res.data || [])
    } catch (err) {
      console.error('Failed to load announcements:', err)
    } finally {
      setLoading(false)
    }
  }

  // Poll for unread count every 30 seconds
  useEffect(() => {
    loadUnreadCount()
    const interval = setInterval(loadUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleToggle = async () => {
    const nextOpen = !isOpen
    setIsOpen(nextOpen)
    
    if (nextOpen) {
      loadAnnouncements()
      if (unreadCount > 0) {
        try {
          await announcementAPI.markAsRead()
          setUnreadCount(0)
        } catch (err) {
          console.error('Failed to mark announcements as read', err)
        }
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await announcementAPI.createAnnouncement(form)
      setForm({ title: '', content: '' })
      setShowModal(false)
      loadAnnouncements()
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to create announcement'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={handleToggle}
        className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-lg dark:text-gray-400 dark:hover:bg-gray-800 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1 border-2 border-white dark:border-gray-900">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-in slide-in-from-top-2 duration-200">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/50">
            <h3 className="font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              Company Announcements
            </h3>
            {canCreate && (
              <button
                onClick={() => {
                  setIsOpen(false)
                  setShowModal(true)
                }}
                className="text-xs bg-primary-100 text-primary-700 hover:bg-primary-200 dark:bg-primary-900/30 dark:text-primary-400 dark:hover:bg-primary-900/50 px-2 py-1 rounded-md font-semibold transition-colors flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> New
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto p-2">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-primary-600" />
              </div>
            ) : announcements.length === 0 ? (
              <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                <Megaphone className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No announcements yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {announcements.map((ann) => (
                  <div key={ann.id} className="p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border border-transparent dark:border-gray-700/30">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 line-clamp-1">{ann.title}</h4>
                      <span className="text-[10px] text-gray-500 shrink-0 ml-2 mt-0.5">{formatDate(ann.createdAt)}</span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{ann.content}</p>
                    <div className="mt-2 text-[10px] text-gray-400 font-medium">
                      By {ann.authorName}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                New Announcement
              </h2>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => setForm({...form, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700/50 focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all"
                  placeholder="Announcement title"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
                <textarea
                  required
                  rows={6}
                  maxLength={2000}
                  value={form.content}
                  onChange={(e) => setForm({...form, content: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700/50 focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all resize-none"
                  placeholder="Write your announcement here..."
                />
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700/50 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg font-medium text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg font-medium text-sm transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Post Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
