import { useState, useEffect, useMemo } from 'react'
import { Plus, Search, Edit, Trash2, X, Briefcase, LayoutGrid, List, Eye, Calendar, Users, Brain } from 'lucide-react'
import { projectAPI, skillAPI, employeeAPI, getApiErrorMessage, sanitizePayload } from '../lib/api'
import { formatDate, truncate } from '../lib/format'
import { Link } from 'react-router-dom'
import StatCard from '../components/ui/StatCard'
import { StatusBadge } from '../components/ui/StatusBadge'
import DataTable from '../components/ui/DataTable'

const emptyProject = {
  name: '', client: '', startDate: '', endDate: '', priority: 'MEDIUM',
  status: 'OPEN', budgetedHeadcount: 1, description: '', requirements: [],
}

const STATUS_OPTIONS = ['ALL', 'DRAFT', 'OPEN', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD']
const PRIORITY_OPTIONS = ['ALL', 'HIGH', 'MEDIUM', 'LOW']
function PaginationControls({ currentPage, totalPages, pageSize, filteredCount, label = 'items', onPrevious, onNext, onPageClick }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
      <div className="text-sm text-gray-500">
        Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredCount)} of {filteredCount} {label}
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onPrevious}
          disabled={currentPage === 1}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <div className="flex items-center gap-1">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let pageNum;
            if (totalPages <= 5) pageNum = i + 1;
            else if (currentPage <= 3) pageNum = i + 1;
            else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
            else pageNum = currentPage - 2 + i;
            return (
              <button
                key={pageNum}
                onClick={() => onPageClick(pageNum)}
                className={`w-8 h-8 rounded-lg text-sm font-medium ${
                  currentPage === pageNum
                    ? 'bg-primary-600 text-white'
                    : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {pageNum}
              </button>
            );
          })}
        </div>
        <button
          onClick={onNext}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  )
}
export default function Projects() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [priorityFilter, setPriorityFilter] = useState('ALL')
  const [viewMode, setViewMode] = useState('cards')
  const [formOpen, setFormOpen] = useState(false)
  const [detailProject, setDetailProject] = useState(null)
  const [formProject, setFormProject] = useState(emptyProject)
  const [editingProject, setEditingProject] = useState(null)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [allSkills, setAllSkills] = useState([])
  const [selectedSkillId, setSelectedSkillId] = useState('')
  const [requiredLevel, setRequiredLevel] = useState(6)
  const [requiredCount, setRequiredCount] = useState(1)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [assignments, setAssignments] = useState([])
  const [loadingAssignments, setLoadingAssignments] = useState(false)

  const storedUser = localStorage.getItem('user')
  const user = storedUser ? JSON.parse(storedUser) : null
  const userRole = user?.role || ''
  const canEdit = userRole === 'ADMIN' || userRole === 'RESOURCE_MANAGER'

  useEffect(() => { loadProjects(); loadSkills() }, [])

  const loadSkills = async () => {
    try { setAllSkills((await skillAPI.getAll()).data) }
    catch (error) { console.error('Failed to load skills:', error) }
  }

  const loadProjects = async () => {
  setLoadError('')
  try {
    const data = (await projectAPI.getAll()).data
    const indexed = data.map((item, idx) => ({ item, idx }))
    indexed.sort((a, b) => {
      const dateDiff = new Date(b.item.createdAt) - new Date(a.item.createdAt)
      if (dateDiff !== 0) return dateDiff
      return b.idx - a.idx
    })
    setProjects(indexed.map((x) => x.item))
  }
  catch (error) { setLoadError(getApiErrorMessage(error, 'Failed to load projects.')) }
  finally { setLoading(false) }
}

  const stats = useMemo(() => ({
    total: projects.length,
    open: projects.filter((p) => p.status === 'OPEN').length,
    inProgress: projects.filter((p) => p.status === 'IN_PROGRESS').length,
    highPriority: projects.filter((p) => p.priority === 'HIGH').length,
  }), [projects])

  const filteredProjects = useMemo(() => projects.filter((proj) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch =
      proj.name?.toLowerCase().includes(q) ||
      proj.client?.toLowerCase().includes(q) ||
      proj.description?.toLowerCase().includes(q) ||
      proj.requirements?.some((r) => r.skillName?.toLowerCase().includes(q))
    const matchesStatus = statusFilter === 'ALL' || proj.status === statusFilter
    const matchesPriority = priorityFilter === 'ALL' || proj.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  }), [projects, searchTerm, statusFilter, priorityFilter])

  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return filteredProjects.slice(startIndex, startIndex + pageSize)
  }, [filteredProjects, currentPage, pageSize])

  const totalPages = Math.ceil(filteredProjects.length / pageSize)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter, priorityFilter])

  const openCreateProject = () => {
    setEditingProject(null)
    setFormProject({ ...emptyProject, requirements: [] })
    setSelectedSkillId(''); setRequiredLevel(6); setRequiredCount(1)
    setFormOpen(true)
  }

  const openEditProject = (project) => {
    setEditingProject(project)
    setFormProject({
      ...project,
      startDate: project.startDate || '',
      endDate: project.endDate || '',
      requirements: project.requirements?.map((req) => ({
        skillId: req.skillId, skillName: req.skillName,
        requiredLevel: req.requiredLevel || 6,
        isMandatory: req.isMandatory !== false,
        requiredCount: req.requiredCount || 1,
      })) || [],
    })
    setFormOpen(true)
    setDetailProject(null)
  }

  const closeForm = () => { setFormOpen(false); setEditingProject(null); setFormProject(emptyProject); setSaveError('') }
  const handleFormChange = (field, value) => setFormProject((prev) => ({ ...prev, [field]: value }))

  const addProjectRequirement = () => {
    if (!selectedSkillId) return
    const skill = allSkills.find((item) => item.id === selectedSkillId)
    if (!skill || formProject.requirements.some((item) => item.skillId === selectedSkillId)) return
    setFormProject((prev) => ({
      ...prev,
      requirements: [...prev.requirements, {
        skillId: skill.id, skillName: skill.skillName,
        requiredLevel: Number(requiredLevel), isMandatory: true, requiredCount: Number(requiredCount),
      }],
    }))
    setSelectedSkillId(''); setRequiredLevel(6); setRequiredCount(1)
  }

  const removeProjectRequirement = (skillId) => {
    setFormProject((prev) => ({ ...prev, requirements: prev.requirements.filter((item) => item.skillId !== skillId) }))
  }

  const updateRequirementLevel = (skillId, level) => {
    setFormProject((prev) => ({
      ...prev,
      requirements: prev.requirements.map((item) =>
        item.skillId === skillId ? { ...item, requiredLevel: Number(level) } : item
      ),
    }))
  }

  const handleSaveProject = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaveError('')
    const payload = sanitizePayload({
      ...formProject,
      budgetedHeadcount: Number(formProject.budgetedHeadcount),
      requirements: formProject.requirements.map((req) => ({
        skillId: req.skillId, requiredLevel: Number(req.requiredLevel),
        isMandatory: req.isMandatory !== false, requiredCount: Number(req.requiredCount || 1),
      })),
    })
    try {
      if (editingProject) await projectAPI.update(editingProject.id, payload)
      else await projectAPI.create(payload)
      await loadProjects()
      closeForm()
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Failed to save project.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Delete this project?')) return
    try { await projectAPI.delete(projectId); await loadProjects(); setDetailProject(null) }
    catch (error) { console.error('Failed to delete project:', error) }
  }

  const loadAssignments = async (projectId) => {
    setLoadingAssignments(true)
    try {
      const response = await projectAPI.getAssignments(projectId)
      setAssignments(response.data || [])
    } catch (error) {
      console.error('Failed to load assignments', error)
      setAssignments([])
    } finally {
      setLoadingAssignments(false)
    }
  }

  const handleOpenDetail = (proj) => {
    setDetailProject(proj)
    loadAssignments(proj.id)
  }

  const handleUnassign = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to unassign this employee?')) return
    try {
      await employeeAPI.unassignProject(assignmentId)
      await loadAssignments(detailProject.id)
      await loadProjects() // to update assignedCount
    } catch (error) {
      alert(getApiErrorMessage(error, 'Failed to unassign employee'))
    }
  }

  const columns = [
    { key: 'name', header: 'Project', sortable: true, render: (p) => (
      <div>
        <div className="font-medium text-gray-900 dark:text-gray-100">{p.name}</div>
        <div className="text-xs text-gray-500 dark:text-gray-400">{p.client || '—'}</div>
      </div>
    )},
    { key: 'startDate', header: 'Start', sortable: true, render: (p) => formatDate(p.startDate) },
    { key: 'endDate', header: 'End', sortable: true, render: (p) => formatDate(p.endDate) },
    { key: 'priority', header: 'Priority', sortable: true, render: (p) => <StatusBadge status={p.priority} /> },
    { key: 'status', header: 'Status', sortable: true, render: (p) => <StatusBadge status={p.status} /> },
    { key: 'budgetedHeadcount', header: 'Headcount', render: (p) => `${p.assignedCount || 0} / ${p.budgetedHeadcount || 0}` },
    { key: 'description', header: 'Description', render: (p) => {
      const cleanDesc = p.description?.replace(/Imported from Excel.*?(?:\.|$)/i, '').trim();
      return <span className="text-gray-500 dark:text-gray-400 max-w-[180px] inline-block">{truncate(cleanDesc || '—', 50)}</span>
    }},
    { key: 'requirements', header: 'Requirements', render: (p) => (
      <div className="flex flex-wrap gap-1 max-w-[200px]">
        {(p.requirements || []).map((req) => (
          <span key={req.skillId} className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded text-xs border border-transparent dark:border-blue-800/50">
            {req.skillName} L{req.requiredLevel}
          </span>
        ))}
        {!(p.requirements?.length) && <span className="text-gray-400 dark:text-gray-500 text-xs">None</span>}
      </div>
    )},
    { key: 'createdAt', header: 'Created', sortable: true, render: (p) => formatDate(p.createdAt) },
    { key: 'updatedAt', header: 'Updated', sortable: true, render: (p) => formatDate(p.updatedAt) },
    { key: 'actions', header: 'Actions', render: (p) => (
      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => handleOpenDetail(p)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" /></button>
        {canEdit && (
          <>
            <button onClick={() => openEditProject(p)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><Edit className="w-4 h-4 text-gray-600 dark:text-gray-400" /></button>
            <button onClick={() => handleDeleteProject(p.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"><Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" /></button>
          </>
        )}
      </div>
    )},
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Projects</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Full project records with skill requirements</p>
        </div>
        {canEdit && (
          <button onClick={openCreateProject} className="flex items-center gap-2 bg-primary-600 dark:bg-primary-500 text-white px-4 py-2.5 rounded-xl hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors shadow-sm">
            <Plus className="w-4 h-4" /> Add Project
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Briefcase} label="Total Projects" value={stats.total} color="primary" />
        <StatCard icon={Calendar} label="Open" value={stats.open} color="green" />
        <StatCard icon={Users} label="In Progress" value={stats.inProgress} color="blue" />
        <StatCard icon={Briefcase} label="High Priority" value={stats.highPriority} color="red" />
      </div>

      {loadError && <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl border border-red-200 dark:border-red-800/50">{loadError}</div>}

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 space-y-3 transition-colors">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search by name, client, description, or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 bg-white dark:bg-gray-700 dark:text-gray-100 text-sm outline-none transition-colors"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-gray-100 text-sm outline-none transition-colors">
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s.replace('_', ' ')}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 dark:text-gray-100 text-sm outline-none transition-colors">
            {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p === 'ALL' ? 'All Priorities' : p}</option>)}
          </select>
          <div className="flex rounded-xl border border-gray-200 dark:border-gray-600 overflow-hidden">
            <button onClick={() => setViewMode('table')} className={`px-3 py-2.5 transition-colors ${viewMode === 'table' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}><List className="w-4 h-4" /></button>
            <button onClick={() => setViewMode('cards')} className={`px-3 py-2.5 transition-colors ${viewMode === 'cards' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'}`}><LayoutGrid className="w-4 h-4" /></button>
          </div>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500">{filteredProjects.length} of {projects.length} projects</p>
      </div>
<PaginationControls
  currentPage={currentPage}
  totalPages={totalPages}
  pageSize={pageSize}
  filteredCount={filteredProjects.length}
  label="projects"
  onPrevious={() => setCurrentPage(prev => Math.max(1, prev - 1))}
  onNext={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
  onPageClick={(p) => setCurrentPage(p)}
/>
      {viewMode === 'cards' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paginatedProjects.length === 0 ? (
              <div className="col-span-full text-center py-16 text-gray-400 dark:text-gray-500">No projects match your filters</div>
            ) : (
              paginatedProjects.map((proj) => (
                <div key={proj.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all flex flex-col overflow-hidden">
                  <div className={`h-1.5 ${
                    proj.priority === 'HIGH' ? 'bg-red-500' :
                    proj.priority === 'MEDIUM' ? 'bg-yellow-400' : 'bg-green-400'
                  }`} />
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0 pr-2">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 leading-snug">{proj.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{proj.client}</p>
                      </div>
                      <StatusBadge status={proj.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                      <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg px-3 py-2 border border-transparent dark:border-gray-600/30">
                        <p className="text-xs text-gray-400 dark:text-gray-500">Priority</p>
                        <p className={`font-semibold mt-0.5 ${
                          proj.priority === 'HIGH' ? 'text-red-600 dark:text-red-400' :
                          proj.priority === 'MEDIUM' ? 'text-yellow-600 dark:text-yellow-500' :
                          'text-green-600 dark:text-green-500'
                        }`}>
                          {proj.priority}
                        </p>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg px-3 py-2 border border-transparent dark:border-gray-600/30">
                        <p className="text-xs text-gray-400 dark:text-gray-500">Headcount</p>
                        <p className={`font-semibold mt-0.5 ${
                          (proj.assignedCount || 0) >= (proj.budgetedHeadcount || 1) ? 'text-green-600 dark:text-green-500' : 'text-gray-800 dark:text-gray-200'
                        }`}>{proj.assignedCount || 0} / {proj.budgetedHeadcount ?? 0}</p>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700/30 rounded-lg px-3 py-2 col-span-2 border border-transparent dark:border-gray-600/30">
                        <p className="text-xs text-gray-400 dark:text-gray-500">Timeline</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mt-0.5">{formatDate(proj.startDate)} → {formatDate(proj.endDate)}</p>
                      </div>
                    </div>

                    {proj.description && proj.description.replace(/Imported from Excel.*?(?:\.|$)/i, '').trim() && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 line-clamp-2">
                        {proj.description.replace(/Imported from Excel.*?(?:\.|$)/i, '').trim()}
                      </p>
                    )}

                    <div className="mt-auto">
                      <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">
                        Required Skills ({proj.requirements?.length || 0})
                      </p>
                      <div className="flex flex-wrap gap-1.5 min-h-[24px]">
                        {(proj.requirements || []).length > 0 ? proj.requirements.map((req) => (
                          <span key={req.skillId} className={`px-2 py-0.5 rounded-lg text-xs font-medium ${
                            req.isMandatory ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50' : 'bg-gray-100 text-gray-600 dark:bg-gray-700/50 dark:text-gray-400 border border-transparent dark:border-gray-600/50'
                          }`}>
                            {req.skillName} L{req.requiredLevel}{req.isMandatory ? ' *' : ''}
                          </span>
                        )) : (
                          <span className="text-xs text-gray-400 dark:text-gray-500 italic">No requirements</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex border-t border-gray-100 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-700/30">
                    <button onClick={() => handleOpenDetail(proj)} className="flex-1 py-2.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      View Details
                    </button>
                    {canEdit && (
                      <Link to="/matching" state={{ projectId: proj.id }} className="flex-1 py-2.5 text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors border-l border-gray-100 dark:border-gray-700 flex items-center justify-center gap-1">
                        <Brain className="w-3.5 h-3.5" /> Match
                      </Link>
                    )}
                    {canEdit && (
                      <button onClick={() => openEditProject(proj)} className="flex-1 py-2.5 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border-l border-gray-100 dark:border-gray-700">
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredProjects.length)} of {filteredProjects.length} projects
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                          currentPage === pageNum
                            ? 'bg-primary-600 text-white'
                            : 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <DataTable
          columns={columns}
          data={filteredProjects}
          pageSize={10}
          emptyMessage="No projects match your filters"
          expandableRender={(p) => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Description</p>
                <p className="text-gray-700">{p.description || 'No description'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Skill Requirements</p>
                {(p.requirements || []).map((req) => (
                  <div key={req.skillId} className="flex justify-between py-1 text-gray-700">
                    <span>{req.skillName} {req.isMandatory && <span className="text-red-500 text-xs">*</span>}</span>
                    <span className="text-gray-400">Level {req.requiredLevel} · {req.requiredCount ?? 1} needed</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        />
      )}

      {detailProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 p-4 backdrop-blur-sm transition-all">
          <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-transparent dark:border-gray-800 transition-colors">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{detailProject.name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">{detailProject.client}</p>
              </div>
              <button onClick={() => setDetailProject(null)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"><X className="w-5 h-5 text-gray-500 dark:text-gray-400" /></button>
            </div>
            <div className="overflow-y-auto p-6 space-y-5">
              <div className="flex flex-wrap gap-2">
                <StatusBadge status={detailProject.status} />
                <StatusBadge status={detailProject.priority} />
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  ['Start Date', formatDate(detailProject.startDate)],
                  ['End Date', formatDate(detailProject.endDate)],
                  ['Headcount', `${detailProject.assignedCount || 0} / ${detailProject.budgetedHeadcount}`],
                  ['Created', formatDate(detailProject.createdAt)],
                  ['Updated', formatDate(detailProject.updatedAt)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-gray-400 dark:text-gray-500 uppercase">{label}</p>
                    <p className="font-medium text-gray-800 dark:text-gray-200 mt-0.5">{value ?? '—'}</p>
                  </div>
                ))}
              </div>
              {detailProject.description && (
                <div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 uppercase mb-1">Description</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{detailProject.description}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500 uppercase mb-2">Skill Requirements ({detailProject.requirements?.length || 0})</p>
                <div className="space-y-2">
                  {(detailProject.requirements || []).map((req) => (
                    <div key={req.skillId} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 rounded-lg px-4 py-2.5 text-sm border border-transparent dark:border-gray-700/50">
                      <span className="font-medium dark:text-gray-200">{req.skillName} {req.isMandatory && <span className="text-red-500 dark:text-red-400">*</span>}</span>
                      <span className="text-gray-500 dark:text-gray-400">Level {req.requiredLevel} · {req.requiredCount ?? 1} positions</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500 uppercase mb-2">Assigned Employees ({assignments.length})</p>
                {loadingAssignments ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">Loading assignments...</p>
                ) : assignments.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg border border-transparent dark:border-gray-700/50">No employees currently assigned.</p>
                ) : (
                  <div className="space-y-2">
                    {assignments.map(a => (
                      <div key={a.assignmentId} className="flex flex-col sm:flex-row sm:items-center justify-between bg-white dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50 rounded-xl p-3 gap-3 shadow-sm hover:shadow-md transition-shadow">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-gray-100">{a.employeeName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{a.designation} · Since {formatDate(a.startDate)}</p>
                        </div>
                        {canEdit && (
                          <button onClick={() => handleUnassign(a.assignmentId)} className="text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 px-3 py-1.5 rounded-lg transition-colors">
                            Unassign
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-800">
              {canEdit && (
                <button onClick={() => openEditProject(detailProject)} className="flex-1 py-2.5 bg-primary-600 dark:bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors">Edit Project</button>
              )}
              <button onClick={() => setDetailProject(null)} className="px-5 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Close</button>
            </div>
          </div>
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm transition-opacity" onClick={closeForm}></div>
          <div className="relative w-full max-w-3xl bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-white/20 dark:border-gray-700/50">
            <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-primary-50/50 dark:from-primary-900/20 to-white dark:to-gray-900">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/30 text-white shrink-0">
                  {editingProject ? <Edit className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">{editingProject ? 'Edit Project' : 'Create New Project'}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">Define project scope and requirements</p>
                </div>
              </div>
              <button onClick={closeForm} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProject} className="overflow-y-auto flex flex-col p-8 space-y-6">
              {saveError && (
                <div className="bg-red-50 text-red-700 px-4 py-3 rounded-2xl border border-red-100 text-sm">{saveError}</div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Project Name *
                  <input required value={formProject.name} onChange={(e) => handleFormChange('name', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" placeholder="e.g. Website Redesign" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Client
                  <input value={formProject.client} onChange={(e) => handleFormChange('client', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" placeholder="e.g. Acme Corp" />
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Start Date
                  <input type="date" value={formProject.startDate} onChange={(e) => handleFormChange('startDate', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  End Date
                  <input type="date" value={formProject.endDate} onChange={(e) => handleFormChange('endDate', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Priority
                  <select value={formProject.priority} onChange={(e) => handleFormChange('priority', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none appearance-none cursor-pointer">
                    <option value="HIGH">HIGH</option><option value="MEDIUM">MEDIUM</option><option value="LOW">LOW</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-gray-100 dark:border-gray-800 pt-6">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Status
                  <select value={formProject.status} onChange={(e) => handleFormChange('status', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none appearance-none cursor-pointer">
                    {STATUS_OPTIONS.filter((s) => s !== 'ALL').map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Target Headcount
                  <input type="number" min="1" value={formProject.budgetedHeadcount} onChange={(e) => handleFormChange('budgetedHeadcount', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
                </label>
              </div>
              <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
                <textarea value={formProject.description} onChange={(e) => handleFormChange('description', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none resize-none" rows="3" placeholder="Briefly describe the project goals..." />
              </label>
              <div className="space-y-4 border-t border-gray-100 dark:border-gray-800 pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Skill Requirements</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Add the skills needed for this project</p>
                  </div>
                  <span className="text-xs font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-3 py-1 rounded-full">{formProject.requirements.length} required</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                  <select value={selectedSkillId} onChange={(e) => setSelectedSkillId(e.target.value)} className="md:col-span-2 w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 outline-none focus:border-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100">
                    <option value="">Select a skill to require...</option>
                    {allSkills.map((skill) => <option key={skill.id} value={skill.id}>{skill.skillName}</option>)}
                  </select>
                  <div className="flex gap-2">
                    <input type="number" min="1" max="10" value={requiredLevel} onChange={(e) => setRequiredLevel(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 px-4 py-2.5 outline-none focus:border-primary-500 bg-white dark:bg-gray-800 dark:text-gray-100" placeholder="Lvl (1-10)" />
                    <button type="button" onClick={addProjectRequirement} className="rounded-xl bg-gray-900 dark:bg-gray-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors shadow-sm">Add</button>
                  </div>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {formProject.requirements.map((req) => (
                    <div key={req.skillId} className="flex items-center gap-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/80 px-4 py-3 shadow-sm hover:shadow transition-all group">
                      <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center shrink-0 text-primary-600 dark:text-primary-400 font-semibold text-xs">
                        L{req.requiredLevel}
                      </div>
                      <span className="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">{req.skillName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 dark:text-gray-500">Level:</span>
                        <input type="number" min="1" max="10" value={req.requiredLevel} onChange={(e) => updateRequirementLevel(req.skillId, e.target.value)} className="w-16 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-2 py-1 text-sm text-center outline-none focus:border-primary-500" />
                        <button type="button" onClick={() => removeProjectRequirement(req.skillId)} className="p-2 opacity-50 hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 rounded-lg transition-all ml-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {formProject.requirements.length === 0 && (
                    <div className="text-center py-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl text-gray-400 dark:text-gray-500 text-sm">
                      No requirements added yet
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-6 mt-6 border-t border-gray-100 dark:border-gray-800">
                <button type="button" onClick={closeForm} className="rounded-2xl px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-2xl bg-primary-600 dark:bg-primary-500 px-8 py-3 text-sm font-bold text-white hover:bg-primary-700 dark:hover:bg-primary-600 disabled:opacity-50 shadow-lg shadow-primary-500/25 transition-all">
                  {saving ? 'Saving...' : editingProject ? 'Update Project' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
