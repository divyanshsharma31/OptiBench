import { useState, useEffect, useMemo } from 'react'
import { User, MapPin, Briefcase, Calendar, Star, TrendingUp, Clock, Award, Loader2, X, AlertCircle, Plus, CheckCircle } from 'lucide-react'
import { employeeAPI, performanceAPI, leaveAPI, skillAPI, getApiErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'

export default function MyProfile() {
  const [profile, setProfile] = useState(null)
  const [assignments, setAssignments] = useState([])
  const [performance, setPerformance] = useState([])
  const [leaves, setLeaves] = useState([])
  const [showLeaveModal, setShowLeaveModal] = useState(false)
  const [leaveForm, setLeaveForm] = useState({ startDate: '', endDate: '', reason: '' })
  const [submittingLeave, setSubmittingLeave] = useState(false)
  const [allSkills, setAllSkills] = useState([])
  const [showSkillModal, setShowSkillModal] = useState(false)
  const [skillForm, setSkillForm] = useState({ skillId: '', proficiencyLevel: 5, certificationUrl: '' })
  const [skillSearch, setSkillSearch] = useState('')
  const [submittingSkill, setSubmittingSkill] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const user = useMemo(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  }, [])

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    setLoading(true)
    setError('')
    try {
      const [profileRes, assignmentsRes, leavesRes, skillsRes] = await Promise.all([
        employeeAPI.getMyProfile(),
        employeeAPI.getMyAssignments().catch(() => ({ data: [] })),
        leaveAPI.getMyLeaves().catch(() => ({ data: [] })),
        skillAPI.getAll().catch(() => ({ data: [] }))
      ])
      setProfile(profileRes.data)
      setAssignments(assignmentsRes.data || [])
      setLeaves(leavesRes.data || [])
      setAllSkills(skillsRes.data || [])

      // Load performance data
      try {
        const perfRes = await performanceAPI.getMyRecords()
        setPerformance(perfRes.data || [])
      } catch {
        // Performance data may not exist yet
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your profile.'))
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 dark:text-primary-500 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 text-sm">Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-6 py-4 rounded-2xl border border-red-200 dark:border-red-800/50 max-w-md text-center">
          <p className="font-medium">{error}</p>
          <button onClick={loadProfile} className="mt-3 text-sm text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 font-semibold underline">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (!profile) return null

  const initials = profile.name
    ? profile.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const proficiencyColor = (level) => {
    if (level >= 8) return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/50'
    if (level >= 5) return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800/50'
    if (level >= 3) return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50'
    return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700'
  }

  const statusColor = (status) => {
    const s = status?.toUpperCase()
    if (s === 'BENCH') return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
    if (s === 'ALLOCATED') return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
    if (s === 'TRAINING') return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400'
    if (s === 'NOTICE_PERIOD') return 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
    return 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300'
  }

  const handleRequestLeave = async (e) => {
    e.preventDefault()
    setSubmittingLeave(true)
    try {
      await leaveAPI.requestLeave(leaveForm)
      setShowLeaveModal(false)
      setLeaveForm({ startDate: '', endDate: '', reason: '' })
      const leavesRes = await leaveAPI.getMyLeaves()
      setLeaves(leavesRes.data || [])
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to request leave.'))
    } finally {
      setSubmittingLeave(false)
    }
  }

  const handleAddSkill = async (e) => {
    e.preventDefault()
    setSubmittingSkill(true)
    try {
      await employeeAPI.addMySkill(skillForm)
      setShowSkillModal(false)
      setSkillForm({ skillId: '', proficiencyLevel: 5, certificationUrl: '' })
      setSkillSearch('')
      
      const profileRes = await employeeAPI.getMyProfile()
      setProfile(profileRes.data)
    } catch (err) {
      alert(getApiErrorMessage(err, 'Failed to add skill.'))
    } finally {
      setSubmittingSkill(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {user?.mustChangePassword && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/50 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between shadow-sm gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 dark:bg-yellow-900/50 p-2 rounded-xl text-yellow-600 dark:text-yellow-500">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-yellow-800 dark:text-yellow-400">Temporary Password Active</h3>
              <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-0.5">Your auto-generated password will expire in 24 hours. Please change it immediately.</p>
            </div>
          </div>
          <a href="/change-password" className="bg-yellow-500 dark:bg-yellow-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-yellow-600 dark:hover:bg-yellow-500 transition-colors shadow-sm whitespace-nowrap sm:ml-4 self-end sm:self-auto">
            Change Password
          </a>
        </div>
      )}

      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-6 text-white shadow-lg shadow-primary-500/20">
        <div className="flex items-center gap-5">
          {profile.photoUrl ? (
            <img src={profile.photoUrl} alt={profile.name || 'User'} className="w-16 h-16 rounded-2xl object-cover border-2 border-white/30 shadow-md" />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center border-2 border-white/30 shadow-md">
              <span className="text-2xl font-bold">{initials}</span>
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold">Welcome, {(profile.name || '').split(' ')[0] || 'Employee'}!</h1>
            <p className="text-primary-100 text-sm">{profile.designation || 'Employee'} · {profile.location || 'No location set'}</p>
          </div>
          <div className="ml-auto">
            <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${statusColor(profile.currentStatus)}`}>
              {(profile.currentStatus || '').replace(/_/g, ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Briefcase className="w-4 h-4" />
            <span className="text-xs font-medium">Experience</span>
          </div>
          <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{profile.experience ?? 0} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">years</span></p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Star className="w-4 h-4" />
            <span className="text-xs font-medium">Skills</span>
          </div>
          <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{profile.skills?.length || 0}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 mb-1">
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-medium">Available From</span>
          </div>
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatDate(profile.availableFrom) || '—'}</p>
        </div>
      </div>

      {/* Profile Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Personal Info */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            Personal Details
          </h2>
          <div className="space-y-4">
            {[
              ['Full Name', profile.name],
              ['Email', profile.email],
              ['Designation', profile.designation],
              ['Location', profile.location],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700/50 last:border-0">
                <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{value || '—'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Star className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              Skills & Proficiency
            </h2>
            <button
              onClick={() => setShowSkillModal(true)}
              className="bg-primary-50 text-primary-600 hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-400 dark:hover:bg-primary-900/50 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Skill
            </button>
          </div>
          {(profile.skills?.length || 0) === 0 ? (
            <div className="text-center py-8 text-gray-400 dark:text-gray-500">
              <Star className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No skills on record yet</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {profile.skills.map((skill) => (
                <div key={skill.skillId} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-gray-50 dark:border-gray-700/50 last:border-0 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{skill.skillName}</span>
                    {skill.approvalStatus === 'APPROVED' && (
                      <CheckCircle className="w-4 h-4 text-green-500" title="Verified Skill" />
                    )}
                    {skill.approvalStatus === 'PENDING' && (
                      <span className="text-[10px] bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 px-1.5 py-0.5 rounded font-bold">PENDING</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${proficiencyColor(skill.proficiencyLevel)}`}>
                      Level {skill.proficiencyLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Assignments */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <Briefcase className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          Project Assignments
        </h2>
        {assignments.length === 0 ? (
          <div className="text-center py-8 text-gray-400 dark:text-gray-500">
            <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No active project assignments</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Project</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Role</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Start Date</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">End Date</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a, i) => (
                  <tr key={a.id || i} className="border-b border-gray-50 dark:border-gray-700/50 last:border-0 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="py-3 px-2 font-medium text-gray-900 dark:text-gray-100">{a.projectName || a.project?.name || '—'}</td>
                    <td className="py-3 px-2 text-gray-600 dark:text-gray-300">{a.role || '—'}</td>
                    <td className="py-3 px-2 text-gray-600 dark:text-gray-300">{formatDate(a.startDate || a.assignedDate)}</td>
                    <td className="py-3 px-2 text-gray-600 dark:text-gray-300">{formatDate(a.endDate) || '—'}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                        a.active !== false ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400'
                      }`}>
                        {a.active !== false ? 'Active' : 'Completed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Performance */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          Performance Records
        </h2>
        {performance.length === 0 ? (
          <div className="text-center py-8 text-gray-400 dark:text-gray-500">
            <Award className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No performance records available</p>
          </div>
        ) : (
          <div className="space-y-3">
            {performance.map((rec, i) => (
              <div key={rec.id || i} className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900 dark:text-gray-100">Review: {formatDate(rec.reviewDate)}</span>
                  {rec.aggregateScore != null && (
                    <span className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      rec.aggregateScore >= 80 ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' :
                      rec.aggregateScore >= 50 ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' :
                      'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                    }`}>
                      Score: {rec.aggregateScore}%
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3 mt-3">
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700 text-center">
                    <span className="block text-xs text-gray-500 dark:text-gray-400">Task Comp.</span>
                    <span className="font-medium text-sm dark:text-gray-200">{rec.taskCompletion || 0}%</span>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700 text-center">
                    <span className="block text-xs text-gray-500 dark:text-gray-400">Client Rating</span>
                    <span className="font-medium text-sm dark:text-gray-200">{rec.clientRating || 0}/5</span>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700 text-center">
                    <span className="block text-xs text-gray-500 dark:text-gray-400">Bugs</span>
                    <span className="font-medium text-sm dark:text-gray-200">{rec.bugCount || 0}</span>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-2 rounded border border-gray-100 dark:border-gray-700 text-center">
                    <span className="block text-xs text-gray-500 dark:text-gray-400">Missed Deadlines</span>
                    <span className="font-medium text-sm dark:text-gray-200">{rec.deadlineMisses || 0}</span>
                  </div>
                </div>
                {rec.managerComments && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 italic bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                    "{rec.managerComments}"
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Leave Requests */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 transition-colors">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            Leave Requests
          </h2>
          <button 
            onClick={() => setShowLeaveModal(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-700 transition-colors shadow-sm"
          >
            Request Leave
          </button>
        </div>
        
        {leaves.length === 0 ? (
          <div className="text-center py-8 text-gray-400 dark:text-gray-500">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No leave requests found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Start Date</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">End Date</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Reason</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l, i) => (
                  <tr key={l.id || i} className="border-b border-gray-50 dark:border-gray-700/50 last:border-0 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="py-3 px-2 font-medium text-gray-900 dark:text-gray-100">{formatDate(l.startDate)}</td>
                    <td className="py-3 px-2 text-gray-600 dark:text-gray-300">{formatDate(l.endDate)}</td>
                    <td className="py-3 px-2 text-gray-600 dark:text-gray-300 max-w-[200px] truncate" title={l.reason}>{l.reason}</td>
                    <td className="py-3 px-2">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                        l.status === 'APPROVED' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800/50' :
                        l.status === 'REJECTED' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800/50' :
                        'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50'
                      }`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Leave Request Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Request Leave</h2>
              <button 
                onClick={() => setShowLeaveModal(false)}
                className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleRequestLeave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.startDate}
                    onChange={(e) => setLeaveForm({...leaveForm, startDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700/50 focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date</label>
                  <input
                    type="date"
                    required
                    value={leaveForm.endDate}
                    onChange={(e) => setLeaveForm({...leaveForm, endDate: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700/50 focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reason</label>
                <textarea
                  required
                  rows={4}
                  maxLength={1000}
                  value={leaveForm.reason}
                  onChange={(e) => setLeaveForm({...leaveForm, reason: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700/50 focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all resize-none"
                  placeholder="Please describe the reason for your leave..."
                />
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700/50 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg font-medium text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingLeave}
                  className="flex-1 px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg font-medium text-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submittingLeave && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Skill Modal */}
      {showSkillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Add Skill</h2>
              <button 
                onClick={() => {
                  setShowSkillModal(false)
                  setSkillSearch('')
                }}
                className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddSkill} className="p-6 space-y-4">
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Search & Select Skill</label>
                <input
                  type="text"
                  required={!skillForm.skillId}
                  placeholder="Type to search skills..."
                  value={skillSearch}
                  onFocus={() => {
                     // small trick to force re-render or show dropdown
                     setSkillForm({...skillForm, skillId: ''})
                  }}
                  onChange={(e) => {
                    setSkillSearch(e.target.value)
                    setSkillForm({...skillForm, skillId: ''}) // reset id while typing
                  }}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700/50 focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all"
                />
                {!skillForm.skillId && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {allSkills
                      .filter(s => !profile.skills?.find(ps => ps.skillId === s.id))
                      .filter(s => (s.skillName || '').toLowerCase().includes((skillSearch || '').toLowerCase()))
                      .map(s => (
                        <div 
                          key={s.id} 
                          onClick={() => {
                            setSkillForm({...skillForm, skillId: s.id})
                            setSkillSearch(s.skillName)
                          }}
                          className="px-3 py-2 hover:bg-primary-50 dark:hover:bg-gray-700 cursor-pointer text-sm text-gray-700 dark:text-gray-200"
                        >
                          {s.skillName} <span className="text-xs text-gray-400">({s.category})</span>
                        </div>
                    ))}
                    {allSkills
                      .filter(s => !profile.skills?.find(ps => ps.skillId === s.id))
                      .filter(s => (s.skillName || '').toLowerCase().includes((skillSearch || '').toLowerCase()))
                      .length === 0 && (
                        <div className="px-3 py-2 text-sm text-gray-500">No matching skills found.</div>
                    )}
                  </div>
                )}
                {!skillForm.skillId && skillSearch && (
                  <p className="text-xs text-red-500 mt-1">Please select a valid skill from the dropdown list.</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Proficiency Level (1-10): {skillForm.proficiencyLevel}</label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={skillForm.proficiencyLevel}
                  onChange={(e) => setSkillForm({...skillForm, proficiencyLevel: parseInt(e.target.value)})}
                  className="w-full accent-primary-600"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Beginner (1)</span>
                  <span>Expert (10)</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex justify-between">
                  <span>Certificate URL</span>
                  <span className="text-gray-400 font-normal">Optional</span>
                </label>
                <input
                  type="url"
                  value={skillForm.certificationUrl}
                  onChange={(e) => setSkillForm({...skillForm, certificationUrl: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm bg-gray-50 dark:bg-gray-700/50 focus:ring-2 focus:ring-primary-500 dark:text-white outline-none transition-all"
                  placeholder="https://coursera.org/verify/..."
                />
                <p className="text-xs text-gray-500 mt-1">Provide a certificate link to request verification from HR. Verified skills stand out on your profile!</p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setShowSkillModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700/50 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg font-medium text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingSkill || !skillForm.skillId}
                  className="flex-1 px-4 py-2 text-white bg-primary-600 hover:bg-primary-700 rounded-lg font-medium text-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submittingSkill && <Loader2 className="w-4 h-4 animate-spin" />}
                  {skillForm.certificationUrl ? 'Submit for Verification' : 'Add Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
