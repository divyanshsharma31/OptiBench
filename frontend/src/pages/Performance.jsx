import { useState, useEffect } from 'react'
import {
  Brain, User, AlertTriangle, CheckCircle2, XCircle, ShieldAlert,
  TrendingDown, Bug, CalendarX, Star, Target, Loader2, Sparkles, Search, Plus
} from 'lucide-react'
import { employeeAPI, performanceAPI, getApiErrorMessage } from '../lib/api'
import StatCard from '../components/ui/StatCard'
import ProgressBar from '../components/ui/ProgressBar'

const ACTION_CONFIG = {
  KEEP: { label: 'Keep Employee', color: 'green', icon: CheckCircle2 },
  WARNING: { label: 'Issue Warning', color: 'yellow', icon: AlertTriangle },
  PIP: { label: 'Performance Improvement Plan', color: 'purple', icon: ShieldAlert },
  REPLACE: { label: 'Consider Replacement', color: 'red', icon: XCircle },
}

export default function Performance() {
  const [employees, setEmployees] = useState([])
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [records, setRecords] = useState([])
  const [analysis, setAnalysis] = useState(null)
  const [aiStatus, setAiStatus] = useState(null)
  const [loadingRecords, setLoadingRecords] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [employeeAssignments, setEmployeeAssignments] = useState([])
  const [formReview, setFormReview] = useState({
    projectId: '',
    clientRating: 5,
    bugCount: 0,
    deadlineMisses: 0,
    managerComments: ''
  })
  const [submittingReview, setSubmittingReview] = useState(false)

  useEffect(() => {
    loadEmployees()
    loadAiStatus()
  }, [])

  useEffect(() => {
    if (selectedEmployeeId) {
      loadRecords(selectedEmployeeId)
      setAnalysis(null)
    }
  }, [selectedEmployeeId])

  const loadEmployees = async () => {
    try {
      const res = await employeeAPI.getAll()
      const employeeList = res.data || []
      setEmployees(employeeList)
      if (employeeList.length > 0) {
        const preferred = employeeList.find((employee) => employee.name?.toLowerCase().includes('rahul'))
        setSelectedEmployeeId((preferred || employeeList[0]).id)
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load employees'))
    }
  }

  const loadAiStatus = async () => {
    try {
      const res = await performanceAPI.getAiStatus()
      setAiStatus(res.data)
    } catch {
      setAiStatus({ geminiConfigured: false, fallbackMode: 'RULE-BASED' })
    }
  }

  const loadRecords = async (employeeId) => {
    setLoadingRecords(true)
    setError('')
    try {
      const res = await performanceAPI.getByEmployee(employeeId)
      setRecords(res.data || [])
    } catch (err) {
      setRecords([])
      setError(getApiErrorMessage(err, 'Failed to load performance records'))
    } finally {
      setLoadingRecords(false)
    }
  }

  const handleAnalyze = async () => {
    if (!selectedEmployeeId) return
    setAnalyzing(true)
    setError('')
    setAnalysis(null)
    try {
      const res = await performanceAPI.analyze(selectedEmployeeId)
      setAnalysis(res.data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Analysis failed. Ensure performance records exist for this employee.'))
    } finally {
      setAnalyzing(false)
    }
  }

  const openReviewModal = async () => {
    if (!selectedEmployeeId) return
    try {
      const res = await employeeAPI.getAssignments(selectedEmployeeId)
      setEmployeeAssignments(res.data || [])
      setFormReview({
        projectId: res.data && res.data.length > 0 ? res.data[0].projectId : '',
        clientRating: 5,
        bugCount: 0,
        deadlineMisses: 0,
        taskCompletion: 100,
        attendanceScore: 100,
        managerComments: ''
      })
      setReviewModalOpen(true)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch assignments for review.'))
    }
  }

  const closeReviewModal = () => {
    setReviewModalOpen(false)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    setSubmittingReview(true)
    try {
      await performanceAPI.createRecord({
        employeeId: selectedEmployeeId,
        projectId: formReview.projectId || null,
        clientRating: Number(formReview.clientRating),
        bugCount: Number(formReview.bugCount),
        deadlineMisses: Number(formReview.deadlineMisses),
        taskCompletion: Number(formReview.taskCompletion),
        attendanceScore: Number(formReview.attendanceScore),
        managerComments: formReview.managerComments
      })
      closeReviewModal()
      loadRecords(selectedEmployeeId)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to submit review.'))
    } finally {
      setSubmittingReview(false)
    }
  }

  const latestRecord = records[0]
  const actionConfig = analysis ? ACTION_CONFIG[analysis.recommendedAction] || ACTION_CONFIG.KEEP : null
  const ActionIcon = actionConfig?.icon

  const filteredEmployees = employees.filter((employee) => {
    const q = searchTerm.toLowerCase()
    return (
      employee.name?.toLowerCase().includes(q) ||
      employee.designation?.toLowerCase().includes(q) ||
      employee.email?.toLowerCase().includes(q)
    )
  })

  // Reset selected employee if it's not in the filtered list
  useEffect(() => {
    if (selectedEmployeeId && !filteredEmployees.find(e => e.id === selectedEmployeeId)) {
      setSelectedEmployeeId('')
      setRecords([])
      setAnalysis(null)
    }
  }, [searchTerm, filteredEmployees, selectedEmployeeId])

  // Auto-select employee when search matches exactly one employee
  useEffect(() => {
    if (searchTerm && filteredEmployees.length === 1 && filteredEmployees[0].id !== selectedEmployeeId) {
      setSelectedEmployeeId(filteredEmployees[0].id)
    }
  }, [searchTerm, filteredEmployees, selectedEmployeeId])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
            <Brain className="h-7 w-7 text-primary-600 dark:text-primary-400" />
            Live Performance Analysis
          </h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
           
          </p>
        </div>
        {aiStatus && (
          <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium ${
            aiStatus.geminiConfigured
              ? 'border-green-200 dark:border-green-800/50 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400'
              : 'border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
          }`}>
            <Sparkles className="h-4 w-4" />
            {aiStatus.geminiConfigured ? 'Gemini AI Active' : 'Rule-based analysis active'}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Search Employee</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search by name, designation, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-100 pl-9 pr-4 py-2.5 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 outline-none transition-colors"
              />
            </div>
          </div>
          <div className="flex-1">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Select Employee</label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-100 px-4 py-2.5 focus:border-primary-500 focus:ring-2 focus:ring-primary-500 outline-none transition-colors"
            >
              <option value="">Select an employee...</option>
              {filteredEmployees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} — {employee.designation || 'Employee'}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button
              onClick={openReviewModal}
              disabled={!selectedEmployeeId}
              className="flex items-center justify-center gap-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 px-4 py-2.5 font-medium text-gray-700 dark:text-gray-300 transition hover:bg-gray-50 dark:hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-5 w-5" />
              Submit Review
            </button>
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !selectedEmployeeId || records.length === 0}
              className="flex items-center justify-center gap-2 rounded-lg bg-primary-600 dark:bg-primary-500 px-6 py-2.5 font-medium text-white transition hover:bg-primary-700 dark:hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Brain className="h-5 w-5" />
                  Analyze with AI
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/30 px-4 py-3 text-red-700 dark:text-red-400">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          {error}
        </div>
      )}

      {loadingRecords ? (
        <div className="flex items-center justify-center py-12 text-gray-500 dark:text-gray-400">
          <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          Loading performance data...
        </div>
      ) : latestRecord ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard icon={Target} label="Completion" value={`${latestRecord.taskCompletion ?? 0}%`} color="blue" />
            <StatCard icon={User} label="Attendance" value={`${latestRecord.attendanceScore ?? 0}%`} color="green" />
            <StatCard icon={Star} label="Client Rating" value={`${latestRecord.clientRating ?? 0}/5`} color="yellow" />
            <StatCard icon={Bug} label="Bug Count" value={latestRecord.bugCount ?? 0} color="red" />
            <StatCard icon={CalendarX} label="Missed Deadlines" value={latestRecord.deadlineMisses ?? 0} color="purple" />
            <StatCard icon={TrendingDown} label="Aggregate Score" value={`${latestRecord.aggregateScore ?? 0}%`} color="primary" />
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors">
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">Performance Breakdown</h3>
            <div className="space-y-4">
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Project Completion</span>
                  <span className="font-medium dark:text-gray-200">{latestRecord.taskCompletion ?? 0}%</span>
                </div>
                <ProgressBar value={latestRecord.taskCompletion ?? 0} showLabel={false} />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Attendance</span>
                  <span className="font-medium dark:text-gray-200">{latestRecord.attendanceScore ?? 0}%</span>
                </div>
                <ProgressBar value={latestRecord.attendanceScore ?? 0} showLabel={false} />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">Client Rating</span>
                  <span className="font-medium dark:text-gray-200">{latestRecord.clientRating ?? 0}/5</span>
                </div>
                <ProgressBar value={(latestRecord.clientRating ?? 0) * 20} showLabel={false} />
              </div>
            </div>
            {latestRecord.managerComments && (
              <p className="mt-4 border-l-4 border-gray-200 dark:border-gray-700 pl-4 text-sm italic text-gray-600 dark:text-gray-400">
                Manager note: {latestRecord.managerComments}
              </p>
            )}
          </div>
        </>
      ) : selectedEmployeeId && !loadingRecords ? (
        <div className="rounded-lg border border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-900/30 px-4 py-3 text-amber-800 dark:text-amber-400">
          No performance records for this employee. Restart the backend to seed demo data, or add records via API.
        </div>
      ) : null}

      {analysis && actionConfig && (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm transition-colors">
          <div className={`border-b dark:border-gray-700 px-6 py-4 ${
            actionConfig.color === 'green' ? 'border-green-100 dark:border-green-800/50 bg-green-50 dark:bg-green-900/30' :
            actionConfig.color === 'yellow' ? 'border-yellow-100 dark:border-yellow-800/50 bg-yellow-50 dark:bg-yellow-900/30' :
            actionConfig.color === 'purple' ? 'border-purple-100 dark:border-purple-800/50 bg-purple-50 dark:bg-purple-900/30' :
            'border-red-100 dark:border-red-800/50 bg-red-50 dark:bg-red-900/30'
          }`}>
            <div className="flex items-center gap-3">
              <ActionIcon className={`h-8 w-8 ${
                actionConfig.color === 'green' ? 'text-green-600 dark:text-green-400' :
                actionConfig.color === 'yellow' ? 'text-yellow-600 dark:text-yellow-500' :
                actionConfig.color === 'purple' ? 'text-purple-600 dark:text-purple-400' :
                'text-red-600 dark:text-red-500'
              }`} />
              <div>
                <p className="text-sm font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">HR Recommendation</p>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{actionConfig.label}</h2>
                <p className="mt-0.5 text-gray-600 dark:text-gray-300">{analysis.summary}</p>
              </div>
              <div className="ml-auto text-right">
                <span className="text-xs text-gray-500 dark:text-gray-400">Source: {analysis.analysisSource}</span>
                {analysis.confidenceScore != null && (
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Confidence: {Math.round(analysis.confidenceScore * 100)}%
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6">
            <div>
              <h3 className="mb-2 font-semibold text-gray-900 dark:text-gray-100">Detailed Analysis</h3>
              <p className="whitespace-pre-line leading-relaxed text-gray-700 dark:text-gray-300">{analysis.explanation}</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {analysis.strengths?.length > 0 && (
                <div>
                  <h4 className="mb-2 flex items-center gap-1 font-medium text-green-700 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" /> Strengths
                  </h4>
                  <ul className="space-y-1">
                    {analysis.strengths.map((strength, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <span className="mt-1 text-green-500 dark:text-green-400">•</span> {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {analysis.riskFactors?.length > 0 && (
                <div>
                  <h4 className="mb-2 flex items-center gap-1 font-medium text-red-700 dark:text-red-400">
                    <AlertTriangle className="h-4 w-4" /> Risk Factors
                  </h4>
                  <ul className="space-y-1">
                    {analysis.riskFactors.map((risk, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <span className="mt-1 text-red-500 dark:text-red-400">•</span> {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeReviewModal}></div>
          <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden flex flex-col border border-white/20 dark:border-gray-700/50">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-white dark:bg-gray-900">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Submit Performance Review</h2>
              <button onClick={closeReviewModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleReviewSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[80vh] bg-white dark:bg-gray-900">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Project Assignment</label>
                <select
                  value={formReview.projectId}
                  onChange={(e) => setFormReview({ ...formReview, projectId: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2.5 outline-none focus:border-primary-500"
                  required
                >
                  <option value="">Select a project...</option>
                  {employeeAssignments.map((a) => (
                    <option key={a.id} value={a.projectId}>
                      {a.projectName || a.project?.name || 'Project'}
                    </option>
                  ))}
                </select>
                {employeeAssignments.length === 0 && (
                  <p className="text-xs text-red-500 dark:text-red-400 mt-1">This employee has no active assignments to review.</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Client Rating (0-5)</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={formReview.clientRating}
                    onChange={(e) => setFormReview({ ...formReview, clientRating: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2 outline-none focus:border-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bug Count</label>
                  <input
                    type="number"
                    min="0"
                    value={formReview.bugCount}
                    onChange={(e) => setFormReview({ ...formReview, bugCount: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2 outline-none focus:border-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Missed Deadlines</label>
                  <input
                    type="number"
                    min="0"
                    value={formReview.deadlineMisses}
                    onChange={(e) => setFormReview({ ...formReview, deadlineMisses: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2 outline-none focus:border-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Task Completion (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formReview.taskCompletion}
                    onChange={(e) => setFormReview({ ...formReview, taskCompletion: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2 outline-none focus:border-primary-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attendance Score (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formReview.attendanceScore}
                    onChange={(e) => setFormReview({ ...formReview, attendanceScore: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2 outline-none focus:border-primary-500"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Manager Comments</label>
                <textarea
                  rows="4"
                  value={formReview.managerComments}
                  onChange={(e) => setFormReview({ ...formReview, managerComments: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-3 outline-none focus:border-primary-500"
                  placeholder="Leave a detailed performance comment..."
                  required
                />
              </div>
              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview || employeeAssignments.length === 0}
                  className="px-5 py-2.5 rounded-lg bg-primary-600 dark:bg-primary-500 text-sm font-medium text-white hover:bg-primary-700 dark:hover:bg-primary-600 disabled:opacity-50 transition-colors"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
