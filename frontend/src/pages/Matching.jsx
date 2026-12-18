import { useState, useEffect, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, Brain, Clock, Sparkles, Users, ChevronRight, AlertCircle, CheckCircle2, Info, Briefcase, X } from 'lucide-react'
import { projectAPI, matchingAPI, employeeAPI, getApiErrorMessage } from '../lib/api'
import { formatDate } from '../lib/format'
import { StatusBadge } from '../components/ui/StatusBadge'
import ProgressBar from '../components/ui/ProgressBar'
import StatCard from '../components/ui/StatCard'

const FIT_ICONS = {
  Ready: CheckCircle2,
  Close: Sparkles,
  Trainable: Clock,
  Waitlisted: AlertCircle,
  'Not Recommended': AlertCircle,
}

export default function Matching() {
  const location = useLocation()
  const [projects, setProjects] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [selectedProject, setSelectedProject] = useState(null)
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(false)
  const [loadingProjects, setLoadingProjects] = useState(true)
  const [error, setError] = useState('')
  const [minScore, setMinScore] = useState(0)
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [assignEmployee, setAssignEmployee] = useState(null)
  const [assigning, setAssigning] = useState(false)
  const [assignMessage, setAssignMessage] = useState('')
  const [assignError, setAssignError] = useState('')
  const [assignWarning, setAssignWarning] = useState('')

  useEffect(() => { loadAllProjects() }, [])

  useEffect(() => {
    if (location.state?.projectId && projects.length > 0) {
      const project = projects.find((p) => p.id === location.state.projectId)
      if (project) handleFindMatches(project)
    }
  }, [location.state?.projectId, projects])

  const loadAllProjects = async () => {
    setLoadingProjects(true)
    try {
      const response = await projectAPI.getAll()
      setProjects(response.data)
    } catch (err) {
      console.error('Failed to load projects:', err)
    } finally {
      setLoadingProjects(false)
    }
  }

  const filteredProjects = useMemo(() => projects.filter((proj) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      proj.name?.toLowerCase().includes(q) ||
      proj.client?.toLowerCase().includes(q) ||
      proj.description?.toLowerCase().includes(q)
    const matchesStatus = statusFilter === 'ALL' || proj.status === statusFilter
    return matchesSearch && matchesStatus
  }), [projects, searchTerm, statusFilter])

  const filteredMatches = useMemo(() =>
    matches.filter((m) => (m.matchScore ?? 0) >= minScore),
  [matches, minScore])

  const handleFindMatches = async (project) => {
    setSelectedProject(project)
    setLoading(true)
    setError('')
    setMatches([])
    try {
      const response = await matchingAPI.getMatchesForProject(project.id)
      setMatches(response.data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to find matches. Make sure you are logged in.'))
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-blue-600'
    if (score >= 40) return 'text-yellow-600'
    return 'text-gray-500'
  }

  const getRecommendationStyle = (fitStatus) => {
    const styles = {
      Ready: 'bg-green-50 border-green-200 text-green-800',
      Close: 'bg-blue-50 border-blue-200 text-blue-800',
      Trainable: 'bg-yellow-50 border-yellow-200 text-yellow-800',
      Waitlisted: 'bg-orange-50 border-orange-200 text-orange-800',
      'Not Recommended': 'bg-red-50 border-red-200 text-red-800',
    }
    return styles[fitStatus] || 'bg-gray-50 border-gray-200 text-gray-700'
  }

  const openAssignModal = (employee) => {
    setAssignEmployee(employee)
    setAssignModalOpen(true)
    setAssignMessage('')
    setAssignError('')
    setAssignWarning('')
  }

  const handleAssignProject = async (force = false) => {
    if (!selectedProject) {
      setAssignError('No project selected')
      return
    }

    setAssigning(true)
    setAssignError('')
    setAssignMessage('')
    if (!force) setAssignWarning('')

    try {
      const userStr = localStorage.getItem('user')
      let assignedBy = 'admin'
      if (userStr) {
        try {
          const user = JSON.parse(userStr)
          assignedBy = user.email || user.username || 'admin'
        } catch (e) {
          console.error('Failed to parse user from localStorage:', e)
        }
      }

      const response = await employeeAPI.assignProject(
        assignEmployee.employeeId,
        selectedProject.id,
        assignedBy,
        force
      )
      
      const { success, warning, message } = response.data || {}
      
      if (warning && !force) {
        setAssignWarning(message)
        setAssigning(false)
        return
      }
      
      if (!success) {
        setAssignError(message || 'Failed to assign project')
        setAssigning(false)
        return
      }

      setAssignMessage(message || 'Project assigned successfully')
      
      // Refresh matches after successful assignment
      await handleFindMatches(selectedProject)
      
      setTimeout(() => {
        setAssignModalOpen(false)
      }, 2000)
    } catch (error) {
      console.error('Assign project error:', error)
      setAssignError(getApiErrorMessage(error, 'Failed to assign project'))
      setAssigning(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
            <Brain className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">AI Matching</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Search a project and get AI-powered bench employee recommendations with match scores</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Search Panel */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Find Project</h2>
            <div className="relative mb-3">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search by name, client..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 dark:text-gray-100 outline-none transition-colors"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm mb-3 bg-white dark:bg-gray-700 dark:text-gray-100 outline-none transition-colors"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="DRAFT">Draft</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="COMPLETED">Completed</option>
            </select>

            {loadingProjects ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600" />
              </div>
            ) : (
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 custom-scrollbar">
                {filteredProjects.length === 0 ? (
                  <p className="text-gray-400 dark:text-gray-500 text-sm text-center py-6">No projects found</p>
                ) : (
                  filteredProjects.map((proj) => (
                    <button
                      key={proj.id}
                      onClick={() => handleFindMatches(proj)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all group ${
                        selectedProject?.id === proj.id
                          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 dark:border-primary-500/50 ring-1 ring-primary-200 dark:ring-primary-500/30'
                          : 'border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 bg-white dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 dark:text-gray-100 text-sm truncate">{proj.name}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{proj.client}</div>
                          <div className="flex items-center gap-2 mt-2">
                            <StatusBadge status={proj.status} />
                            <StatusBadge status={proj.priority} />
                          </div>
                          <div className="text-xs text-gray-400 dark:text-gray-500 mt-1.5">
                            {proj.requirements?.length || 0} skills · {proj.budgetedHeadcount ?? 0} headcount
                          </div>
                        </div>
                        <ChevronRight className={`w-4 h-4 mt-1 shrink-0 transition-transform ${
                          selectedProject?.id === proj.id ? 'text-primary-600 dark:text-primary-400' : 'text-gray-300 dark:text-gray-600 group-hover:text-gray-400 dark:group-hover:text-gray-500'
                        }`} />
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
            <p className="text-xs text-gray-400 mt-3">{filteredProjects.length} projects available</p>
          </div>

          {selectedProject && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">Project Requirements</h3>
              <div className="space-y-1.5">
                {(selectedProject.requirements || []).map((req) => (
                  <div key={req.skillId} className="flex justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">{req.skillName}</span>
                    <span className="text-gray-400 dark:text-gray-500 text-xs">Level {req.requiredLevel}{req.isMandatory ? ' *' : ''}</span>
                  </div>
                ))}
                {!(selectedProject.requirements?.length) && (
                  <p className="text-sm text-gray-400 dark:text-gray-500">No skill requirements defined</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Match Results Panel */}
        <div className="lg:col-span-2 space-y-4">
          {!selectedProject ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-16 shadow-sm border border-gray-200 dark:border-gray-700 text-center transition-colors">
              <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <Brain className="w-10 h-10 text-primary-400 dark:text-primary-500" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">Select a Project to Start Matching</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto">
                Search and select any project from the left panel. The AI engine will analyze bench employees and rank them by skill fit, experience, availability, and performance.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedProject.name}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{selectedProject.client} · {formatDate(selectedProject.startDate)} – {formatDate(selectedProject.endDate)}</p>
                  </div>
                  <div className="flex gap-2">
                    <StatusBadge status={selectedProject.status} />
                    <StatusBadge status={selectedProject.priority} />
                  </div>
                </div>
              </div>

              {!loading && matches.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  <StatCard icon={Users} label="Matches Found" value={filteredMatches.length} color="primary" />
                  <StatCard icon={CheckCircle2} label="Ready to Deploy" value={matches.filter((m) => m.fitStatus === 'Ready').length} color="green" />
                  <StatCard icon={Sparkles} label="Top Match Score" value={`${Math.round(matches[0]?.matchScore ?? 0)}%`} color="blue" />
                </div>
              )}

              {matches.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-xl px-5 py-3 shadow-sm border border-gray-200 dark:border-gray-700 flex items-center gap-4 transition-colors">
                  <span className="text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">Min match score:</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={minScore}
                    onChange={(e) => setMinScore(Number(e.target.value))}
                    className="flex-1 accent-primary-600 dark:accent-primary-500"
                  />
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 w-10">{minScore}%</span>
                </div>
              )}

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
                {loading ? (
                  <div className="text-center py-20">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                      <div className="absolute inset-0 rounded-full border-4 border-primary-100 dark:border-primary-900/50" />
                      <div className="absolute inset-0 rounded-full border-4 border-primary-600 dark:border-primary-500 border-t-transparent animate-spin" />
                      <Brain className="absolute inset-0 m-auto w-7 h-7 text-primary-600 dark:text-primary-400" />
                    </div>
                    <p className="font-medium text-gray-700 dark:text-gray-300">Analyzing bench employees...</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Matching skills, experience, availability & performance</p>
                  </div>
                ) : error ? (
                  <div className="text-center py-16 px-6">
                    <AlertCircle className="w-10 h-10 text-red-400 dark:text-red-500 mx-auto mb-3" />
                    <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
                  </div>
                ) : filteredMatches.length === 0 ? (
                  <div className="text-center py-16 px-6">
                    <Info className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium">
                      {matches.length === 0 && selectedProject?.requirements?.length === 0
                        ? 'This project has no skill requirements — import them from the Projects Excel sheet'
                        : matches.length === 0
                        ? 'No suitable bench employees found for this project'
                        : 'No matches above the minimum score threshold'}
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Try lowering the minimum score filter or check project skill requirements</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {filteredMatches.map((match, index) => {
                      const FitIcon = FIT_ICONS[match.fitStatus] || Info
                      return (
                        <div key={match.employeeId} className="p-5 hover:bg-gray-50/50 dark:hover:bg-gray-700/30 transition-colors">
                          <div className="flex items-start gap-4">
                            <div className="flex flex-col items-center gap-1 shrink-0">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                                index === 0 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-500' :
                                index === 1 ? 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300' :
                                index === 2 ? 'bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-500' :
                                'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400'
                              }`}>
                                #{index + 1}
                              </div>
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4 mb-3">
                                <div>
                                  <h3 className="font-semibold text-gray-900 dark:text-gray-100">{match.employeeName}</h3>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">{match.email}</p>
                                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{match.designation} · {match.experience} yrs experience</p>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className={`text-3xl font-bold ${getScoreColor(match.matchScore)}`}>
                                    {Math.round(match.matchScore)}%
                                  </div>
                                  <div className="mt-1"><StatusBadge status={match.fitStatus} /></div>
                                </div>
                              </div>

                              <div className="mb-3">
                                <ProgressBar value={match.matchScore} size="sm" showLabel={false} />
                              </div>

                              {/* Score Breakdown */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                                {[
                                  { label: 'Skills', value: match.skillScore, weight: '50%' },
                                  { label: 'Experience', value: match.experienceScore, weight: '20%' },
                                  { label: 'Availability', value: match.availabilityScore, weight: '20%' },
                                  { label: 'Performance', value: match.performanceScore, weight: '10%' },
                                ].map(({ label, value, weight }) => (
                                  <div key={label} className="bg-gray-50 dark:bg-gray-700/30 rounded-lg px-3 py-2 border border-transparent dark:border-gray-600/30">
                                    <div className="text-xs text-gray-400 dark:text-gray-500">{label} ({weight})</div>
                                    <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{Math.round(value ?? 0)}%</div>
                                    <ProgressBar value={value ?? 0} size="sm" showLabel={false} />
                                  </div>
                                ))}
                              </div>

                              {/* Recommendation */}
                              {match.recommendation && (
                                <div className={`flex items-start gap-2 p-3 rounded-xl border text-sm mb-3 ${getRecommendationStyle(match.fitStatus)}`}>
                                  <FitIcon className="w-4 h-4 mt-0.5 shrink-0" />
                                  <span>{match.recommendation}</span>
                                </div>
                              )}

                              {/* Skills Tags */}
                              <div className="flex flex-wrap gap-1.5">
                                {match.matchingSkills?.map((skill) => (
                                  <span key={skill} className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border border-transparent dark:border-green-800/50 rounded-lg text-xs font-medium">
                                    <CheckCircle2 className="w-3 h-3" /> {skill}
                                  </span>
                                ))}
                                {match.missingSkills?.map((skill) => (
                                  <span key={skill} className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 border border-transparent dark:border-red-800/50 rounded-lg text-xs font-medium">
                                    <AlertCircle className="w-3 h-3" /> {skill}
                                  </span>
                                ))}
                              </div>

                              {match.estimatedTrainingDays > 0 && (
                                <div className="flex items-center gap-2 mt-3 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-transparent dark:border-amber-700/30 rounded-lg px-3 py-2">
                                  <Clock className="w-4 h-4" />
                                  <span>Estimated <strong className="dark:text-amber-300">{match.estimatedTrainingDays} days</strong> upskilling needed for missing skills</span>
                                </div>
                              )}

                              <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                                <button
                                  onClick={() => openAssignModal(match)}
                                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                                >
                                  <Briefcase className="w-4 h-4" />
                                  Assign to {selectedProject?.name}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {assignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setAssignModalOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-white/20 dark:border-gray-700/50">
            <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-green-50/50 dark:from-green-900/20 to-white dark:to-gray-900">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 flex items-center justify-center shadow-lg shadow-green-500/30 text-white shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">Assign Project</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Assign employee to a project</p>
                </div>
              </div>
              <button onClick={() => setAssignModalOpen(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50/80 dark:bg-gray-800/80 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-inner">
                  <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Employee</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">{assignEmployee?.employeeName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{assignEmployee?.designation}</p>
                </div>
                <div className="bg-primary-50/80 dark:bg-primary-900/30 rounded-2xl p-4 border border-primary-100 dark:border-primary-800/50 shadow-inner">
                  <p className="text-xs font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider mb-1">Project</p>
                  <p className="text-sm font-bold text-primary-900 dark:text-primary-100 truncate">{selectedProject?.name}</p>
                  <p className="text-xs text-primary-700 dark:text-primary-300 truncate">{selectedProject?.client}</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-900/30 dark:to-blue-900/10 rounded-2xl p-5 border border-blue-200 dark:border-blue-800/50 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 uppercase tracking-wider mb-1">Match Score</p>
                  <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">{assignEmployee?.fitStatus}</p>
                </div>
                <div className="text-3xl font-black text-blue-900 dark:text-blue-200">
                  {Math.round(assignEmployee?.matchScore ?? 0)}%
                </div>
              </div>

              {assignWarning && (
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100/50 dark:from-yellow-900/30 dark:to-yellow-900/10 text-yellow-800 dark:text-yellow-400 p-4 rounded-2xl border border-yellow-200 dark:border-yellow-800/50 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="flex gap-3 items-start">
                    <div className="shrink-0 mt-0.5 bg-yellow-200/50 dark:bg-yellow-900/50 p-1 rounded-lg">
                      <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-yellow-800 dark:text-yellow-300">Review Assignment</h3>
                      <p className="text-sm mt-1 leading-relaxed">{assignWarning}</p>
                    </div>
                  </div>
                </div>
              )}

              {assignError && (
                <div className="bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-900/30 dark:to-red-900/10 text-red-800 dark:text-red-400 p-4 rounded-2xl border border-red-200 dark:border-red-800/50 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="flex gap-3 items-start">
                    <div className="shrink-0 mt-0.5 bg-red-200/50 dark:bg-red-900/50 p-1 rounded-lg">
                      <svg className="w-5 h-5 text-red-600 dark:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-red-800 dark:text-red-300">Assignment Failed</h3>
                      <p className="text-sm mt-1 leading-relaxed">{assignError}</p>
                    </div>
                  </div>
                </div>
              )}

              {assignMessage && (
                <div className={`p-4 rounded-2xl border shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200 ${
                  assignMessage.includes('already assigned') 
                    ? 'bg-gradient-to-br from-yellow-50 to-yellow-100/50 dark:from-yellow-900/30 dark:to-yellow-900/10 text-yellow-800 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800/50' 
                    : 'bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/30 dark:to-green-900/10 text-green-800 dark:text-green-400 border-green-200 dark:border-green-800/50'
                }`}>
                  <div className="flex gap-3 items-start">
                    <div className={`shrink-0 mt-0.5 p-1 rounded-lg ${assignMessage.includes('already assigned') ? 'bg-yellow-200/50 dark:bg-yellow-900/50' : 'bg-green-200/50 dark:bg-green-900/50'}`}>
                      {assignMessage.includes('already assigned') ? (
                        <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-green-600 dark:text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <h3 className={`text-sm font-bold ${assignMessage.includes('already assigned') ? 'text-yellow-800 dark:text-yellow-300' : 'text-green-800 dark:text-green-300'}`}>
                        {assignMessage.includes('already assigned') ? 'Duplicate Assignment' : 'Success'}
                      </h3>
                      <p className="text-sm mt-1 leading-relaxed">{assignMessage}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-6 mt-2 border-t border-gray-100 dark:border-gray-800">
                <button
                  onClick={() => setAssignModalOpen(false)}
                  disabled={assigning}
                  className="rounded-2xl px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                {assignWarning ? (
                  <button
                    onClick={() => handleAssignProject(true)}
                    disabled={assigning}
                    className="rounded-2xl bg-gradient-to-r from-yellow-500 to-yellow-600 dark:from-yellow-600 dark:to-yellow-700 px-8 py-3 text-sm font-bold text-white hover:from-yellow-600 hover:to-yellow-700 disabled:opacity-50 shadow-lg shadow-yellow-500/30 transition-all"
                  >
                    {assigning ? 'Assigning...' : 'Proceed Anyway'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleAssignProject(false)}
                    disabled={assigning}
                    className="rounded-2xl bg-gradient-to-r from-green-500 to-green-600 dark:from-green-600 dark:to-green-700 px-8 py-3 text-sm font-bold text-white hover:from-green-600 hover:to-green-700 disabled:opacity-50 shadow-lg shadow-green-500/30 transition-all flex items-center gap-2"
                  >
                    {assigning ? 'Assigning...' : (
                      <>
                        <Briefcase className="w-4 h-4" /> Assign
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
