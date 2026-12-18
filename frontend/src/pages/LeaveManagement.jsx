import { useState, useEffect } from 'react'
import { Calendar, CheckCircle, XCircle, Clock, Search, AlertCircle, Loader2 } from 'lucide-react'
import { leaveAPI, getApiErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'

export default function LeaveManagement() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL') // ALL, PENDING, APPROVED, REJECTED
  const [processingId, setProcessingId] = useState(null)

  useEffect(() => {
    loadLeaves()
  }, [])

  const loadLeaves = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await leaveAPI.getAllLeaves()
      setLeaves(res.data || [])
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load leave requests.'))
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (id, status) => {
    setProcessingId(id)
    try {
      await leaveAPI.updateStatus(id, status)
      // Update local state
      setLeaves(leaves.map(l => l.id === id ? { ...l, status } : l))
    } catch (err) {
      alert(getApiErrorMessage(err, `Failed to ${status.toLowerCase()} leave request.`))
    } finally {
      setProcessingId(null)
    }
  }

  const filteredLeaves = leaves.filter(l => {
    const matchesSearch = 
      l.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      l.employeeEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.reason?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status) => {
    if (status === 'APPROVED') return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/50'
    if (status === 'REJECTED') return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800/50'
    return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Leave Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Review and manage employee leave requests</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800/50 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
          <p className="text-sm text-red-800 dark:text-red-300 font-medium">{error}</p>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-4 transition-colors">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-primary-500 outline-none transition-all cursor-pointer"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Leave List */}
      <div className="space-y-4">
        {filteredLeaves.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center transition-colors">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 dark:bg-gray-700 flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">No Leave Requests</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">No leave requests match your current filters.</p>
          </div>
        ) : (
          filteredLeaves.map((leave) => (
            <div key={leave.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col md:flex-row gap-6 transition-colors">
              {/* Employee Info */}
              <div className="md:w-64 shrink-0 flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-primary-700 dark:text-primary-400 font-bold shrink-0">
                    {(leave.employeeName || 'U')[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{leave.employeeName || 'Unknown Employee'}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{leave.employeeEmail || 'No email'}</p>
                  </div>
                </div>
                <div className="mt-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${getStatusBadge(leave.status)}`}>
                    {leave.status === 'PENDING' && <Clock className="w-3.5 h-3.5" />}
                    {leave.status === 'APPROVED' && <CheckCircle className="w-3.5 h-3.5" />}
                    {leave.status === 'REJECTED' && <XCircle className="w-3.5 h-3.5" />}
                    {leave.status}
                  </span>
                </div>
              </div>

              {/* Leave Details */}
              <div className="flex-1 md:border-l md:border-gray-100 dark:md:border-gray-700 md:pl-6 flex flex-col justify-center">
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-0.5">Start Date</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatDate(leave.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-0.5">End Date</p>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatDate(leave.endDate)}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-0.5">Reason</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/30 p-3 rounded-xl border border-gray-100 dark:border-gray-700/50 line-clamp-3">
                    {leave.reason}
                  </p>
                </div>
              </div>

              {/* Actions */}
              {leave.status === 'PENDING' && (
                <div className="md:w-32 shrink-0 flex md:flex-col gap-2 justify-center border-t border-gray-100 dark:border-gray-700 md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-6">
                  <button
                    onClick={() => handleUpdateStatus(leave.id, 'APPROVED')}
                    disabled={processingId === leave.id}
                    className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40 px-3 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    {processingId === leave.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Approve
                  </button>
                  <button
                    onClick={() => handleUpdateStatus(leave.id, 'REJECTED')}
                    disabled={processingId === leave.id}
                    className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 px-3 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    {processingId === leave.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
