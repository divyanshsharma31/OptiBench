import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { Search, Send, MessageCircle, Circle, Check, CheckCheck, ArrowLeft, Users } from 'lucide-react'
import { chatAPI } from '../lib/api'

const ROLE_COLORS = {
  ADMIN: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400',
  HR_MANAGER: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400',
  RESOURCE_MANAGER: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-400',
  EMPLOYEE: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
}

const ROLE_LABELS = {
  ADMIN: 'Admin',
  HR_MANAGER: 'HR Manager',
  RESOURCE_MANAGER: 'Resource Mgr',
  EMPLOYEE: 'Employee',
}

function getInitials(email) {
  if (!email) return '?'
  const name = email.split('@')[0]
  const parts = name.split(/[._-]/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

function formatTime(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now - date
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  } else if (diffDays === 1) {
    return 'Yesterday'
  } else if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' })
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function formatMessageTime(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function groupMessagesByDate(messages) {
  const groups = []
  let currentDate = null
  for (const msg of messages) {
    const msgDate = new Date(msg.createdAt).toLocaleDateString([], { year: 'numeric', month: 'long', day: 'numeric' })
    if (msgDate !== currentDate) {
      currentDate = msgDate
      groups.push({ type: 'date', label: msgDate })
    }
    groups.push({ type: 'message', data: msg })
  }
  return groups
}

export default function Chat() {
  const [chatableUsers, setChatableUsers] = useState([])
  const [conversations, setConversations] = useState([])
  const [selectedPartner, setSelectedPartner] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [showContacts, setShowContacts] = useState(true)
  const messagesEndRef = useRef(null)
  const pollIntervalRef = useRef(null)
  const inputRef = useRef(null)

  const storedUser = localStorage.getItem('user')
  const currentUser = storedUser ? JSON.parse(storedUser) : null

  const loadChatableUsers = useCallback(async () => {
    try {
      const res = await chatAPI.getUsers()
      setChatableUsers(res.data)
    } catch (e) {
      console.error('Failed to load chatable users:', e)
    }
  }, [])

  const loadConversations = useCallback(async () => {
    try {
      const res = await chatAPI.getConversations()
      setConversations(res.data)
    } catch (e) {
      console.error('Failed to load conversations:', e)
    }
  }, [])

  const loadMessages = useCallback(async (partnerId) => {
    if (!partnerId) return
    try {
      const res = await chatAPI.getMessages(partnerId)
      setMessages(res.data)
    } catch (e) {
      console.error('Failed to load messages:', e)
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      setLoading(true)
      await Promise.all([loadChatableUsers(), loadConversations()])
      setLoading(false)
    }
    init()
  }, [loadChatableUsers, loadConversations])

  // Poll for new messages and conversation updates
  useEffect(() => {
    pollIntervalRef.current = setInterval(() => {
      loadConversations()
      if (selectedPartner) {
        loadMessages(selectedPartner.id)
      }
    }, 5000)
    return () => clearInterval(pollIntervalRef.current)
  }, [selectedPartner, loadConversations, loadMessages])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSelectPartner = async (partner) => {
    setSelectedPartner(partner)
    setShowContacts(false)
    setLoadingMessages(true)
    await loadMessages(partner.id)
    setLoadingMessages(false)
    await loadConversations() // refresh unread counts
    setTimeout(() => inputRef.current?.focus(), 100)
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    const content = newMessage.trim()
    if (!content || !selectedPartner || sending) return

    setSending(true)
    try {
      await chatAPI.sendMessage(selectedPartner.id, content)
      setNewMessage('')
      await loadMessages(selectedPartner.id)
      await loadConversations()
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setSending(false)
    }
  }

  // Merge chatable users with conversations for the contact list
  const contactList = useMemo(() => {
    const convMap = new Map()
    conversations.forEach(c => convMap.set(c.partnerId, c))

    // Start with conversations (users we've chatted with), sorted by recent
    const withConvo = conversations.map(c => ({
      id: c.partnerId,
      email: c.partnerEmail,
      role: c.partnerRole,
      lastMessage: c.lastMessage,
      lastMessageTime: c.lastMessageTime,
      lastMessageIsMine: c.lastMessageIsMine,
      lastMessageRead: c.lastMessageRead,
      unreadCount: c.unreadCount,
    }))

    // Add chatable users we haven't chatted with yet
    const convoIds = new Set(conversations.map(c => c.partnerId))
    const withoutConvo = chatableUsers
      .filter(u => !convoIds.has(u.id))
      .map(u => ({
        id: u.id,
        email: u.email,
        role: u.role,
        lastMessage: null,
        lastMessageTime: null,
        lastMessageIsMine: false,
        lastMessageRead: false,
        unreadCount: 0,
      }))

    return [...withConvo, ...withoutConvo]
  }, [chatableUsers, conversations])

  const filteredContacts = useMemo(() => {
    if (!searchTerm.trim()) return contactList
    const q = searchTerm.toLowerCase()
    return contactList.filter(c =>
      c.email?.toLowerCase().includes(q) ||
      ROLE_LABELS[c.role]?.toLowerCase().includes(q)
    )
  }, [contactList, searchTerm])

  const totalUnread = useMemo(() => {
    return conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)
  }, [conversations])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Messages</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {totalUnread > 0 ? `${totalUnread} unread message${totalUnread > 1 ? 's' : ''}` : 'One-to-one conversations'}
          </p>
        </div>
      </div>

      {/* Chat Container */}
      <div className="flex-1 flex bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden min-h-0">

        {/* Left Panel — Contact List */}
        <div className={`${selectedPartner && !showContacts ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 flex-col border-r border-gray-200 dark:border-gray-700 shrink-0`}>
          {/* Search */}
          <div className="p-4 border-b border-gray-100 dark:border-gray-700/50">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search contacts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-gray-100 transition-all"
              />
            </div>
          </div>

          {/* Contact List */}
          <div className="flex-1 overflow-y-auto">
            {filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                  <Users className="w-7 h-7 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">No contacts found</p>
                <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Try a different search</p>
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <button
                  key={contact.id}
                  onClick={() => handleSelectPartner(contact)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all hover:bg-gray-50 dark:hover:bg-gray-700/50 border-b border-gray-50 dark:border-gray-700/30 ${
                    selectedPartner?.id === contact.id
                      ? 'bg-primary-50/60 dark:bg-primary-900/20 border-l-2 border-l-primary-500'
                      : ''
                  }`}
                >
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center font-semibold text-sm ${
                      ROLE_COLORS[contact.role] || 'bg-gray-100 text-gray-600'
                    }`}>
                      {getInitials(contact.email)}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
                        {contact.email?.split('@')[0]}
                      </span>
                      {contact.lastMessageTime && (
                        <span className="text-[11px] text-gray-400 dark:text-gray-500 shrink-0">
                          {formatTime(contact.lastMessageTime)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <div className="flex items-center gap-1 min-w-0">
                        {contact.lastMessageIsMine && (
                          contact.lastMessageRead 
                            ? <CheckCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            : <Check className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        )}
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {contact.lastMessage || (
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${ROLE_COLORS[contact.role]}`}>
                              {ROLE_LABELS[contact.role]}
                            </span>
                          )}
                        </p>
                      </div>
                      {contact.unreadCount > 0 && (
                        <span className="bg-primary-600 text-white text-[10px] font-bold min-w-[20px] h-5 rounded-full flex items-center justify-center px-1.5 shrink-0">
                          {contact.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right Panel — Messages */}
        <div className={`${!selectedPartner && !showContacts ? 'hidden md:flex' : selectedPartner ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0`}>
          {selectedPartner ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-700/50 bg-white dark:bg-gray-800">
                <button
                  onClick={() => { setShowContacts(true); setSelectedPartner(null) }}
                  className="md:hidden p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                </button>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${
                  ROLE_COLORS[selectedPartner.role] || 'bg-gray-100 text-gray-600'
                }`}>
                  {getInitials(selectedPartner.email)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">
                    {selectedPartner.email?.split('@')[0]}
                  </h3>
                  <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold mt-0.5 ${ROLE_COLORS[selectedPartner.role]}`}>
                    {ROLE_LABELS[selectedPartner.role]}
                  </span>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1 bg-gray-50/50 dark:bg-gray-900/30">
                {loadingMessages ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-blue-100 dark:from-primary-900/30 dark:to-blue-900/30 flex items-center justify-center mb-4">
                      <MessageCircle className="w-9 h-9 text-primary-500 dark:text-primary-400" />
                    </div>
                    <h3 className="text-gray-700 dark:text-gray-300 font-semibold text-sm">No messages yet</h3>
                    <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Send the first message to start the conversation</p>
                  </div>
                ) : (
                  groupMessagesByDate(messages).map((item, index) => {
                    if (item.type === 'date') {
                      return (
                        <div key={`date-${index}`} className="flex items-center justify-center py-3">
                          <span className="px-3 py-1 bg-gray-200/80 dark:bg-gray-700/80 text-gray-500 dark:text-gray-400 text-[11px] font-medium rounded-full">
                            {item.label}
                          </span>
                        </div>
                      )
                    }

                    const msg = item.data
                    const isMine = msg.senderEmail === currentUser?.email
                    return (
                      <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-1`}>
                        <div className={`max-w-[75%] group ${isMine ? 'order-2' : ''}`}>
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMine
                              ? 'bg-primary-600 text-white rounded-br-md'
                              : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-100 dark:border-gray-600 rounded-bl-md shadow-sm'
                          }`}>
                            {msg.content}
                          </div>
                          <div className={`flex items-center gap-1 mt-0.5 px-1 ${isMine ? 'justify-end' : ''}`}>
                            <span className="text-[10px] text-gray-400 dark:text-gray-500">
                              {formatMessageTime(msg.createdAt)}
                            </span>
                            {isMine && (
                              msg.read
                                ? <CheckCheck className="w-3 h-3 text-blue-500" />
                                : <Check className="w-3 h-3 text-gray-400" />
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="flex items-center gap-3 px-5 py-4 border-t border-gray-100 dark:border-gray-700/50 bg-white dark:bg-gray-800">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  maxLength={2000}
                  className="flex-1 px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-gray-100 transition-all"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="p-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md active:scale-95"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            /* Empty State */
            <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary-100 via-blue-100 to-purple-100 dark:from-primary-900/30 dark:via-blue-900/30 dark:to-purple-900/30 flex items-center justify-center mb-6 shadow-inner">
                <MessageCircle className="w-11 h-11 text-primary-500 dark:text-primary-400" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Welcome to Chat</h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 max-w-sm">
                Select a contact from the sidebar to start or continue a conversation
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
