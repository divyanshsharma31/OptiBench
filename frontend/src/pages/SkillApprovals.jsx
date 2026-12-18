import { useState, useEffect } from 'react'
import { CheckCircle2, XCircle, Award, Loader2, ExternalLink } from 'lucide-react'
import { employeeAPI, getApiErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'

export default function SkillApprovals() {
  const [approvals, setApprovals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => {
    loadApprovals()
  }, [])

  const loadApprovals = async () => {
    setLoading(true)
    try {
      const res = await employeeAPI.getPendingSkillApprovals()
      setApprovals(res.data || [])
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load skill approvals'))
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (id, status) => {
    setActionLoading(id)
    try {
      await employeeAPI.updateSkillApprovalStatus(id, status)
      setApprovals(approvals.filter(a => a.id !== id))
    } catch (err) {
      alert(getApiErrorMessage(err, `Failed to ${status.toLowerCase()} skill`))
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Award className="w-7 h-7 text-primary-600 dark:text-primary-400" />
            Skill Verification
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Review and approve employee skill certificates</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {approvals.length === 0 ? (
          <div className="text-center py-16">
            <Award className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">All caught up!</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-1">There are no pending skill verification requests.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50/50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="px-6 py-4 font-semibold">Employee</th>
                  <th className="px-6 py-4 font-semibold">Skill</th>
                  <th className="px-6 py-4 font-semibold text-center">Level</th>
                  <th className="px-6 py-4 font-semibold text-center">Certificate</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                {approvals.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900 dark:text-gray-100">{req.employeeName || 'Unknown Employee'}</div>
                      <div className="text-xs text-gray-500 mt-0.5">Submitted: {formatDate(req.updatedAt || req.createdAt)}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-100">
                      {req.skillName}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 font-bold px-2.5 py-1 rounded-lg text-xs">
                        {req.proficiencyLevel} / 10
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {req.certificationUrl ? (
                        <a 
                          href={req.certificationUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-700 font-medium transition-colors bg-primary-50 px-3 py-1.5 rounded-lg dark:bg-primary-900/30 dark:text-primary-400"
                        >
                          View <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-gray-400 italic">None</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleAction(req.id, 'APPROVED')}
                          disabled={actionLoading === req.id}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Verify & Approve"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleAction(req.id, 'REJECTED')}
                          disabled={actionLoading === req.id}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Reject"
                        >
                          <XCircle className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
