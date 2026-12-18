import { useState, useEffect, useMemo } from 'react'
import { Plus, Search, Edit, Trash2, X, Users, UserCheck, Clock, GraduationCap, Eye, ExternalLink, LayoutGrid, List, MapPin, Briefcase, Mail, Calendar } from 'lucide-react'
import { employeeAPI, skillAPI, projectAPI, getApiErrorMessage, sanitizePayload } from '../lib/api'
import { formatDate, formatCurrency } from '../lib/format'
import StatCard from '../components/ui/StatCard'
import { StatusBadge } from '../components/ui/StatusBadge'
import DataTable from '../components/ui/DataTable'

const emptyEmployee = {
  name: '',
  email: '',
  experience: 0,
  designation: '',
  location: '',
  currentStatus: 'BENCH',
  availableFrom: '',
  ctc: 0,
  photoUrl: '',
  resumeUrl: '',
  skills: [],
}

const STATUS_OPTIONS = ['ALL', 'BENCH', 'ALLOCATED', 'TRAINING', 'NOTICE_PERIOD']
function PaginationControls({ currentPage, totalPages, pageSize, filteredCount, onPrevious, onNext, onPageClick }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
      <div className="text-sm text-gray-500">
        Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredCount)} of {filteredCount} employees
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
export default function Employees() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [viewMode, setViewMode] = useState('cards')
  const [formOpen, setFormOpen] = useState(false)
  const [detailEmployee, setDetailEmployee] = useState(null)
  const [formEmployee, setFormEmployee] = useState(emptyEmployee)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const [allSkills, setAllSkills] = useState([])
  const [selectedSkillId, setSelectedSkillId] = useState('')
  const [selectedProficiency, setSelectedProficiency] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(12)
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [assignEmployee, setAssignEmployee] = useState(null)
  const [projects, setProjects] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [assignMessage, setAssignMessage] = useState('')
  const [assignError, setAssignError] = useState('')
  const [assignWarning, setAssignWarning] = useState('')
  const [tempPasswordData, setTempPasswordData] = useState(null)

  const storedUser = localStorage.getItem('user')
  const user = storedUser ? JSON.parse(storedUser) : null
  const userRole = user?.role || ''
  const canEdit = userRole === 'ADMIN' || userRole === 'HR_MANAGER'
  const canAssign = userRole === 'ADMIN' || userRole === 'RESOURCE_MANAGER'

  useEffect(() => {
    loadEmployees()
    loadSkills()
    loadProjects()
  }, [])

  const loadSkills = async () => {
    try {
      const response = await skillAPI.getAll()
      setAllSkills(response.data)
    } catch (error) {
      console.error('Failed to load skills:', error)
    }
  }

  const loadProjects = async () => {
    try {
      const response = await projectAPI.getAll()
      setProjects(response.data)
    } catch (error) {
      console.error('Failed to load projects:', error)
    }
  }

  const openAssignModal = (employee) => {
    setAssignEmployee(employee)
    setSelectedProjectId('')
    setAssignMessage('')
    setAssignError('')
    setAssignWarning('')
    setAssigning(false)
    setAssignModalOpen(true)
  }

  const handleAssignProject = async (force = false) => {
    if (!selectedProjectId) {
      setAssignError('Please select a project')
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
        assignEmployee.id,
        selectedProjectId,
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
      
      // Refresh employee data after successful assignment
      await loadEmployees()
      
      setTimeout(() => {
        setAssigning(false)
        setAssignModalOpen(false)
      }, 2000)
    } catch (error) {
      console.error('Assign project error:', error)
      setAssignError(getApiErrorMessage(error, 'Failed to assign project'))
      setAssigning(false)
    }
  }

 const loadEmployees = async () => {
  setLoadError('')
  try {
    const response = await employeeAPI.getAll()
    const sorted = [...response.data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    setEmployees(sorted)
  } catch (error) {
    setLoadError(getApiErrorMessage(error, 'Failed to load employees.'))
  } finally {
    setLoading(false)
  }
}

  const stats = useMemo(() => ({
    total: employees.length,
    bench: employees.filter((e) => e.currentStatus === 'BENCH').length,
    allocated: employees.filter((e) => e.currentStatus === 'ALLOCATED').length,
    training: employees.filter((e) => e.currentStatus === 'TRAINING').length,
  }), [employees])

  const filteredEmployees = useMemo(() => employees.filter((emp) => {
    const q = searchTerm.toLowerCase().trim()
    const matchesSearch = !q || (
      emp.name?.toLowerCase().includes(q) ||
      emp.email?.toLowerCase().includes(q) ||
      emp.designation?.toLowerCase().includes(q) ||
      emp.location?.toLowerCase().includes(q) ||
      emp.skills?.some((s) => s.skillName?.toLowerCase().includes(q))
    )
    const matchesStatus = statusFilter === 'ALL' || emp.currentStatus === statusFilter
    return matchesSearch && matchesStatus
  }), [employees, searchTerm, statusFilter])

  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize
    return filteredEmployees.slice(startIndex, startIndex + pageSize)
  }, [filteredEmployees, currentPage, pageSize])

  const totalPages = Math.ceil(filteredEmployees.length / pageSize)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter])

  const openCreateEmployee = () => {
    setEditingEmployee(null)
    setFormEmployee({ ...emptyEmployee, skills: [] })
    setSelectedSkillId('')
    setSelectedProficiency(5)
    setFormOpen(true)
  }

  const openEditEmployee = (employee) => {
    setEditingEmployee(employee)
    setFormEmployee({
      ...employee,
      availableFrom: employee.availableFrom || '',
      availableTo: employee.availableTo || '',
      skills: employee.skills?.map((skill) => ({
        skillId: skill.skillId,
        skillName: skill.skillName,
        proficiencyLevel: skill.proficiencyLevel,
        yearsOfExperience: skill.yearsOfExperience || 1,
      })) || [],
    })
    setFormOpen(true)
    setDetailEmployee(null)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditingEmployee(null)
    setFormEmployee(emptyEmployee)
    setSaveError('')
  }

  const handleFormChange = (field, value) => {
    setFormEmployee((prev) => ({ ...prev, [field]: value }))
  }

  const addEmployeeSkill = () => {
    if (!selectedSkillId) return
    const skill = allSkills.find((item) => item.id === selectedSkillId)
    if (!skill || formEmployee.skills.some((item) => item.skillId === selectedSkillId)) return
    setFormEmployee((prev) => ({
      ...prev,
      skills: [...prev.skills, {
        skillId: skill.id,
        skillName: skill.skillName,
        proficiencyLevel: Number(selectedProficiency),
        yearsOfExperience: 1,
      }],
    }))
    setSelectedSkillId('')
    setSelectedProficiency(5)
  }

  const removeEmployeeSkill = (skillId) => {
    setFormEmployee((prev) => ({
      ...prev,
      skills: prev.skills.filter((item) => item.skillId !== skillId),
    }))
  }

  const updateEmployeeSkillLevel = (skillId, proficiencyLevel) => {
    setFormEmployee((prev) => ({
      ...prev,
      skills: prev.skills.map((item) =>
        item.skillId === skillId ? { ...item, proficiencyLevel: Number(proficiencyLevel) } : item
      ),
    }))
  }

  const handleSaveEmployee = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaveError('')
    const payload = sanitizePayload({
      ...formEmployee,
      experience: Number(formEmployee.experience),
      ctc: Number(formEmployee.ctc),
      skills: formEmployee.skills.map((skill) => ({
        skillId: skill.skillId,
        proficiencyLevel: Number(skill.proficiencyLevel),
        yearsOfExperience: Number(skill.yearsOfExperience || 1),
      })),
    })
    try {
      if (editingEmployee) {
        await employeeAPI.update(editingEmployee.id, payload)
        await loadEmployees()
        closeForm()
      } else {
        const response = await employeeAPI.create(payload)
        setCurrentPage(1)
        await loadEmployees()
        setTempPasswordData({
          name: payload.name,
          email: payload.email,
          password: response.data.temporaryPassword
        })
      }
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Failed to save employee.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEmployee = async (employeeId) => {
    if (!window.confirm('Delete this employee?')) return
    try {
      await employeeAPI.delete(employeeId)
      await loadEmployees()
      setDetailEmployee(null)
    } catch (error) {
      console.error('Failed to delete employee:', error)
    }
  }

  const columns = [
    {
      key: 'name',
      header: 'Employee',
      sortable: true,
      render: (emp) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center shrink-0">
            <span className="text-primary-700 font-semibold text-sm">{emp.name?.charAt(0) || '?'}</span>
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-gray-100">{emp.name}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400">{emp.email}</div>
          </div>
        </div>
      ),
    },
    { key: 'designation', header: 'Designation', sortable: true },
    { key: 'location', header: 'Location', sortable: true },
    {
      key: 'experience',
      header: 'Experience',
      sortable: true,
      render: (emp) => `${emp.experience ?? 0} yrs`,
    },
    {
      key: 'ctc',
      header: 'CTC',
      sortable: true,
      render: (emp) => formatCurrency(emp.ctc),
    },
    {
      key: 'currentStatus',
      header: 'Status',
      sortable: true,
      render: (emp) => <StatusBadge status={emp.currentStatus} />,
    },
    {
      key: 'availableFrom',
      header: 'Available From',
      sortable: true,
      render: (emp) => formatDate(emp.availableFrom),
    },
    {
      key: 'skills',
      header: 'Skills',
      render: (emp) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {(emp.skills || []).map((skill) => (
            <span key={skill.skillId} className="px-2 py-0.5 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded text-xs border border-transparent dark:border-primary-800/50">
              {skill.skillName} <span className="text-primary-400 dark:text-primary-500">L{skill.proficiencyLevel}</span>
            </span>
          ))}
          {!(emp.skills?.length) && <span className="text-gray-400 dark:text-gray-500 text-xs">No skills</span>}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      render: (emp) => formatDate(emp.createdAt),
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      sortable: true,
      render: (emp) => formatDate(emp.updatedAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (emp) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => setDetailEmployee(emp)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" title="View details">
            <Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" />
          </button>
          {canAssign && (
            <button onClick={() => openAssignModal(emp)} className="p-1.5 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg" title="Assign">
              <Briefcase className="w-4 h-4 text-green-600 dark:text-green-500" />
            </button>
          )}
          {canEdit && (
            <>
              <button onClick={() => openEditEmployee(emp)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg" title="Edit">
                <Edit className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              </button>
              <button onClick={() => handleDeleteEmployee(emp.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg" title="Delete">
                <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
              </button>
            </>
          )}
        </div>
      ),
    },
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Employees</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your workforce — full employee records with skills</p>
        </div>
        {canEdit && (
          <button
            onClick={openCreateEmployee}
            className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5 rounded-xl hover:bg-primary-700 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Employee
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Employees" value={stats.total} color="primary" />
        <StatCard icon={Clock} label="On Bench" value={stats.bench} color="yellow" />
        <StatCard icon={UserCheck} label="Allocated" value={stats.allocated} color="green" />
        <StatCard icon={GraduationCap} label="In Training" value={stats.training} color="blue" />
      </div>

      {loadError && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl border border-red-200">{loadError}</div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, designation, location, or skill..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm transition-colors"
            />
          </div>
          <div className="flex rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shrink-0">
            <button onClick={() => setViewMode('cards')} className={`px-3 py-2.5 transition-colors ${viewMode === 'cards' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`} title="Card view">
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode('table')} className={`px-3 py-2.5 transition-colors ${viewMode === 'table' ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}`} title="Table view">
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap mt-3">
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {status === 'ALL' ? 'All' : status.replace('_', ' ')}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-2">{filteredEmployees.length} of {employees.length} employees</p>
      </div>
<PaginationControls
  currentPage={currentPage}
  totalPages={totalPages}
  pageSize={pageSize}
  filteredCount={filteredEmployees.length}
  onPrevious={() => setCurrentPage(prev => Math.max(1, prev - 1))}
  onNext={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
  onPageClick={(p) => setCurrentPage(p)}
/>

      {viewMode === 'cards' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {paginatedEmployees.length === 0 ? (
              <div className="col-span-full text-center py-16 text-gray-400">No employees match your filters</div>
            ) : (
              paginatedEmployees.map((emp) => (
                <div key={emp.id} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700/80 shadow-sm hover:shadow-md transition-all overflow-hidden group">
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/50 dark:to-primary-800/50 rounded-xl flex items-center justify-center shrink-0">
                          <span className="text-primary-700 dark:text-primary-400 font-bold text-lg">{emp.name?.charAt(0)}</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-gray-100">{emp.name}</h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{emp.designation}</p>
                        </div>
                      </div>
                      <StatusBadge status={emp.currentStatus} />
                    </div>

                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm text-gray-600 dark:text-gray-300 mb-5 bg-gray-50/50 dark:bg-gray-700/30 p-3 rounded-xl border border-gray-100/50 dark:border-gray-600/30 transition-colors">
                      <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-primary-400 dark:text-primary-500 shrink-0" /> <span className="truncate">{emp.experience ?? 0} yrs exp</span></div>
                      <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary-400 dark:text-primary-500 shrink-0" /> <span className="truncate">{emp.location || '—'}</span></div>
                      <div className="col-span-2 flex items-center gap-2 text-xs"><Mail className="w-4 h-4 text-primary-400 dark:text-primary-500 shrink-0" /> <span className="truncate text-gray-500 dark:text-gray-400">{emp.email}</span></div>
                      {emp.availableFrom && (
                        <div className="col-span-2 flex items-center gap-2 text-xs"><Calendar className="w-4 h-4 text-primary-400 dark:text-primary-500 shrink-0" /> <span className="text-gray-500 dark:text-gray-400">Available from {formatDate(emp.availableFrom)}</span></div>
                      )}
                    </div>

                    <div className="mb-4">
                      <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">
                        Skills ({emp.skills?.length || 0})
                      </p>
                      <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                        {(emp.skills || []).length > 0 ? emp.skills.map((skill) => (
                          <span key={skill.skillId} className="px-2 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-lg text-xs font-medium border border-transparent dark:border-primary-800/50">
                            {skill.skillName} <span className="text-primary-400 dark:text-primary-500">L{skill.proficiencyLevel}</span>
                          </span>
                        )) : (
                          <span className="text-xs text-gray-400 dark:text-gray-500 italic">No skills assigned</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400 dark:text-gray-500">
                      <span>CTC {formatCurrency(emp.ctc)}</span>
                      <span>Updated {formatDate(emp.updatedAt)}</span>
                    </div>
                  </div>

                  <div className="flex border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 transition-colors">
                    <button onClick={() => setDetailEmployee(emp)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    {canEdit && (
                      <button onClick={() => openEditEmployee(emp)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors border-l border-gray-100 dark:border-gray-700">
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>
                    )}
                    {canAssign && (
                      <button onClick={() => openAssignModal(emp)} className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium text-green-600 dark:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/30 transition-colors border-l border-gray-100 dark:border-gray-700">
                        <Briefcase className="w-3.5 h-3.5" /> Assign
                      </button>
                    )}
                    {canEdit && (
                      <button onClick={() => handleDeleteEmployee(emp.id)} className="flex items-center justify-center px-4 py-2.5 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors border-l border-gray-100 dark:border-gray-700">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          
<PaginationControls
  currentPage={currentPage}
  totalPages={totalPages}
  pageSize={pageSize}
  filteredCount={filteredEmployees.length}
  onPrevious={() => setCurrentPage(prev => Math.max(1, prev - 1))}
  onNext={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
  onPageClick={(p) => setCurrentPage(p)}
/>
        </>
      ) : (
        <DataTable
          columns={columns}
          data={filteredEmployees}
          pageSize={10}
          emptyMessage="No employees match your filters"
          expandableRender={(emp) => (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Contact & Links</p>
                <p className="text-gray-700">{emp.email}</p>
                {emp.photoUrl && (
                  <a href={emp.photoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary-600 mt-1 text-xs">
                    <ExternalLink className="w-3 h-3" /> Photo
                  </a>
                )}
                {emp.resumeUrl && (
                  <a href={emp.resumeUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary-600 mt-1 text-xs">
                    <ExternalLink className="w-3 h-3" /> Resume
                  </a>
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Availability</p>
                <p className="text-gray-700">From: {formatDate(emp.availableFrom)}</p>
                <p className="text-gray-700">To: {formatDate(emp.availableTo)}</p>
                <p className="text-gray-700 mt-1">CTC: {formatCurrency(emp.ctc)}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Skills Detail</p>
                <div className="space-y-1">
                  {(emp.skills || []).map((s) => (
                    <div key={s.skillId} className="flex justify-between text-gray-700">
                      <span>{s.skillName}</span>
                      <span className="text-gray-400">L{s.proficiencyLevel} · {s.yearsOfExperience ?? 0}y</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        />
      )}

      {detailEmployee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 p-4 backdrop-blur-sm transition-all">
          <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-transparent dark:border-gray-800 transition-colors">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center">
                  <span className="text-primary-700 dark:text-primary-400 font-bold text-lg">{detailEmployee.name?.charAt(0)}</span>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{detailEmployee.name}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{detailEmployee.designation}</p>
                </div>
              </div>
              <button onClick={() => setDetailEmployee(null)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  ['Email', detailEmployee.email],
                  ['Location', detailEmployee.location],
                  ['Experience', `${detailEmployee.experience} years`],
                  ['CTC', formatCurrency(detailEmployee.ctc)],
                  ['Status', null],
                  ['Available From', formatDate(detailEmployee.availableFrom)],
                  ['Available To', formatDate(detailEmployee.availableTo)],
                  ['Created', formatDate(detailEmployee.createdAt)],
                  ['Updated', formatDate(detailEmployee.updatedAt)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">{label}</p>
                    {label === 'Status'
                      ? <div className="mt-1"><StatusBadge status={detailEmployee.currentStatus} /></div>
                      : <p className="font-medium text-gray-800 dark:text-gray-200 mt-0.5">{value || '—'}</p>}
                  </div>
                ))}
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">Skills ({detailEmployee.skills?.length || 0})</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(detailEmployee.skills || []).map((s) => (
                    <div key={s.skillId} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 rounded-lg px-3 py-2 text-sm border border-transparent dark:border-gray-700/50 transition-colors">
                      <span className="font-medium dark:text-gray-200">{s.skillName}</span>
                      <span className="text-gray-500 dark:text-gray-400">Level {s.proficiencyLevel} · {s.yearsOfExperience ?? 0}y exp</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 py-4 border-t border-gray-200 dark:border-gray-800">
              {canEdit && (
                <button onClick={() => openEditEmployee(detailEmployee)} className="flex-1 py-2.5 bg-primary-600 text-white rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors">
                  Edit Employee
                </button>
              )}
              <button onClick={() => setDetailEmployee(null)} className="px-5 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Close
              </button>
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
                  {editingEmployee ? <Edit className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
                    {editingEmployee ? 'Edit Employee Profile' : 'Onboard New Employee'}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-0.5">Fill in the employee details below</p>
                </div>
              </div>
              <button onClick={closeForm} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEmployee} className="overflow-y-auto flex flex-col p-8 space-y-6">
              {saveError && (
                <div className="bg-red-50 text-red-700 px-4 py-3 rounded-2xl border border-red-100 text-sm">{saveError}</div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Full Name *
                  <input required value={formEmployee.name} onChange={(e) => handleFormChange('name', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" placeholder="John Doe" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email *
                  <div className="flex items-stretch w-full rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent focus-within:bg-white dark:focus-within:bg-gray-800 bg-gray-50/50 dark:bg-gray-800/50 transition-all">
                    <input 
                      required 
                      type="text" 
                      value={formEmployee.email.replace(/@.*$/, '')} 
                      onChange={(e) => handleFormChange('email', e.target.value + '@company.com')} 
                      className="flex-1 px-4 py-3 border-none bg-transparent dark:text-gray-100 focus:outline-none focus:ring-0 text-sm min-w-0" 
                      placeholder="username"
                    />
                    <div className="flex items-center px-4 bg-gray-100/50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 border-l border-gray-200 dark:border-gray-700 text-sm font-medium">
                      @company.com
                    </div>
                  </div>
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Designation
                  <input value={formEmployee.designation} onChange={(e) => handleFormChange('designation', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" placeholder="e.g. Senior Developer" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Location
                  <input value={formEmployee.location} onChange={(e) => handleFormChange('location', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" placeholder="e.g. New York, NY" />
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 border-t border-gray-100 dark:border-gray-800 pt-6">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Current Status
                  <select value={formEmployee.currentStatus} onChange={(e) => handleFormChange('currentStatus', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none appearance-none cursor-pointer">
                    {STATUS_OPTIONS.filter((s) => s !== 'ALL').map((s) => (
                      <option key={s} value={s}>{s.replace('_', ' ')}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Experience (yrs)
                  <input type="number" min="0" value={formEmployee.experience} onChange={(e) => handleFormChange('experience', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  CTC (Annual)
                  <input type="number" min="0" value={formEmployee.ctc} onChange={(e) => handleFormChange('ctc', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-5">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Available From
                  <input type="date" value={formEmployee.availableFrom} onChange={(e) => handleFormChange('availableFrom', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" />
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-gray-100 dark:border-gray-800 pt-6">
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Photo URL
                  <input value={formEmployee.photoUrl} onChange={(e) => handleFormChange('photoUrl', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" placeholder="https://..." />
                </label>
                <label className="space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Resume URL
                  <input value={formEmployee.resumeUrl} onChange={(e) => handleFormChange('resumeUrl', e.target.value)} className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 dark:text-gray-100 px-4 py-3 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none" placeholder="https://..." />
                </label>
              </div>
              <div className="space-y-4 border-t border-gray-100 dark:border-gray-800 pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Technical Skills</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Add relevant skills and proficiency</p>
                  </div>
                  <span className="text-xs font-semibold bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full">{formEmployee.skills.length} added</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-gray-50 dark:bg-gray-800 p-4 rounded-2xl border border-gray-100 dark:border-gray-700">
                  <select value={selectedSkillId} onChange={(e) => setSelectedSkillId(e.target.value)} className="md:col-span-2 w-full rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-200 px-4 py-2.5 outline-none focus:border-primary-500">
                    <option value="">Select a skill to add...</option>
                    {allSkills.map((skill) => (
                      <option key={skill.id} value={skill.id}>{skill.skillName}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input type="number" min="1" max="10" value={selectedProficiency} onChange={(e) => setSelectedProficiency(e.target.value)} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-200 px-4 py-2.5 outline-none focus:border-primary-500" placeholder="Lvl (1-10)" />
                    <button type="button" onClick={addEmployeeSkill} className="rounded-xl bg-gray-900 dark:bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 dark:hover:bg-primary-700 transition-colors shadow-sm">Add</button>
                  </div>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {formEmployee.skills.map((skill) => (
                    <div key={skill.skillId} className="flex items-center gap-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 shadow-sm hover:shadow transition-all group">
                      <div className="w-8 h-8 rounded-lg bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center shrink-0 text-primary-600 dark:text-primary-400 font-semibold text-xs">
                        L{skill.proficiencyLevel}
                      </div>
                      <span className="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">{skill.skillName}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">Level:</span>
                        <input type="number" min="1" max="10" value={skill.proficiencyLevel} onChange={(e) => updateEmployeeSkillLevel(skill.skillId, e.target.value)} className="w-16 rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-700 dark:text-gray-200 px-2 py-1 text-sm text-center outline-none focus:border-primary-500" />
                        <button type="button" onClick={() => removeEmployeeSkill(skill.skillId)} className="p-2 opacity-50 hover:opacity-100 hover:bg-red-50 dark:hover:bg-red-900/30 text-red-500 dark:text-red-400 rounded-lg transition-all ml-1">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {formEmployee.skills.length === 0 && (
                    <div className="text-center py-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl text-gray-400 text-sm">
                      No skills added yet
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-6 mt-6 border-t border-gray-100 dark:border-gray-800">
                <button type="button" onClick={closeForm} className="rounded-2xl px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-2xl bg-primary-600 px-8 py-3 text-sm font-bold text-white hover:bg-primary-700 disabled:opacity-50 shadow-lg shadow-primary-500/25 transition-all">
                  {saving ? 'Saving...' : editingEmployee ? 'Update Employee' : 'Onboard Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
              <div className="bg-gray-50/80 dark:bg-gray-800/80 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-inner">
                <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-1">Employee to Assign</p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{assignEmployee?.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{assignEmployee?.designation}</p>
              </div>
              
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Select Target Project</label>
                <div className="relative">
                  <select
                    value={selectedProjectId}
                    onChange={(e) => {
                      setSelectedProjectId(e.target.value)
                      setAssignWarning('')
                    }}
                    className="w-full rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 px-4 py-3.5 focus:bg-white dark:focus:bg-gray-800 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none appearance-none font-medium text-gray-800 dark:text-gray-200"
                  >
                    <option value="" className="text-gray-400 dark:text-gray-500">Choose a project...</option>
                    {projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name} {project.client && `(${project.client})`}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>

              {assignWarning && (
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100/50 text-yellow-800 p-4 rounded-2xl border border-yellow-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="flex gap-3 items-start">
                    <div className="shrink-0 mt-0.5 bg-yellow-200/50 p-1 rounded-lg">
                      <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-yellow-800">Review Assignment</h3>
                      <p className="text-sm mt-1 leading-relaxed">{assignWarning}</p>
                    </div>
                  </div>
                </div>
              )}

              {assignError && (
                <div className="bg-gradient-to-br from-red-50 to-red-100/50 text-red-800 p-4 rounded-2xl border border-red-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200">
                  <div className="flex gap-3 items-start">
                    <div className="shrink-0 mt-0.5 bg-red-200/50 p-1 rounded-lg">
                      <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-red-800">Assignment Failed</h3>
                      <p className="text-sm mt-1 leading-relaxed">{assignError}</p>
                    </div>
                  </div>
                </div>
              )}

              {assignMessage && (
                <div className={`p-4 rounded-2xl border shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-200 ${
                  assignMessage.includes('already assigned') 
                    ? 'bg-gradient-to-br from-yellow-50 to-yellow-100/50 text-yellow-800 border-yellow-200' 
                    : 'bg-gradient-to-br from-green-50 to-green-100/50 text-green-800 border-green-200'
                }`}>
                  <div className="flex gap-3 items-start">
                    <div className={`shrink-0 mt-0.5 p-1 rounded-lg ${assignMessage.includes('already assigned') ? 'bg-yellow-200/50' : 'bg-green-200/50'}`}>
                      {assignMessage.includes('already assigned') ? (
                        <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <h3 className={`text-sm font-bold ${assignMessage.includes('already assigned') ? 'text-yellow-800' : 'text-green-800'}`}>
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
                    className="rounded-2xl bg-gradient-to-r from-yellow-500 to-yellow-600 px-8 py-3 text-sm font-bold text-white hover:from-yellow-600 hover:to-yellow-700 disabled:opacity-50 shadow-lg shadow-yellow-500/30 transition-all"
                  >
                    {assigning ? 'Assigning...' : 'Proceed Anyway'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleAssignProject(false)}
                    disabled={assigning || !selectedProjectId}
                    className="rounded-2xl bg-gradient-to-r from-green-500 to-green-600 px-8 py-3 text-sm font-bold text-white hover:from-green-600 hover:to-green-700 disabled:opacity-50 shadow-lg shadow-green-500/30 transition-all flex items-center gap-2"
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
      {tempPasswordData && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-gray-900/60 dark:bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setTempPasswordData(null)}></div>
          <div className="relative w-full max-w-sm bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 text-center animate-in fade-in zoom-in-95 duration-200 border border-transparent dark:border-gray-800">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserCheck className="w-8 h-8 text-green-600 dark:text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Employee Created!</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
              Account created for <strong>{tempPasswordData.email}</strong>. Please share these temporary credentials with the employee. They will expire in 24 hours.
            </p>
            
            <div className="bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 mb-6">
              <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider font-semibold mb-1">Temporary Password</p>
              <div className="flex items-center justify-center gap-2">
                <code className="text-xl font-mono font-bold text-gray-900 dark:text-gray-100">{tempPasswordData.password}</code>
              </div>
            </div>

            <button 
              onClick={() => {
                navigator.clipboard.writeText(tempPasswordData.password);
                alert("Password copied to clipboard!");
              }}
              className="w-full bg-primary-600 text-white py-3 rounded-xl font-bold hover:bg-primary-700 transition-colors mb-3"
            >
              Copy Password
            </button>
            <button 
              onClick={() => setTempPasswordData(null)}
              className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}