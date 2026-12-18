import { useState, useEffect, useMemo } from 'react'
import { Plus, Search, Edit, Trash2, X, Sparkles, LayoutGrid, List, Clock } from 'lucide-react'
import { skillAPI, getApiErrorMessage, sanitizePayload } from '../lib/api'
import { formatDate, formatLabel } from '../lib/format'
import StatCard from '../components/ui/StatCard'
import { StatusBadge } from '../components/ui/StatusBadge'
import DataTable from '../components/ui/DataTable'

const emptySkill = { skillName: '', category: 'OTHER', avgTrainingDays: 14 }

const categories = ['FRONTEND', 'BACKEND', 'CLOUD', 'DATABASE', 'DEVOPS', 'SOFT_SKILLS', 'OTHER']

const CATEGORY_COLORS = {
  FRONTEND: 'border-l-purple-500',
  BACKEND: 'border-l-indigo-500',
  CLOUD: 'border-l-sky-500',
  DATABASE: 'border-l-teal-500',
  DEVOPS: 'border-l-orange-500',
  SOFT_SKILLS: 'border-l-pink-500',
  OTHER: 'border-l-gray-400',
}

export default function Skills() {
  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [viewMode, setViewMode] = useState('table')
  const [formOpen, setFormOpen] = useState(false)
  const [formSkill, setFormSkill] = useState(emptySkill)
  const [editingSkill, setEditingSkill] = useState(null)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [saveError, setSaveError] = useState('')
  const storedUser = localStorage.getItem('user')
  const user = storedUser ? JSON.parse(storedUser) : null
  const userRole = user?.role || ''
  const canEdit = userRole === 'ADMIN' || userRole === 'HR_MANAGER'

  useEffect(() => { loadSkills() }, [])

  const loadSkills = async () => {
    setLoadError('')
    try {
      const response = await skillAPI.getAll()
      setSkills(response.data)
    } catch (error) {
      setLoadError(getApiErrorMessage(error, 'Failed to load skills.'))
    } finally {
      setLoading(false)
    }
  }

  const categoryCounts = useMemo(() => {
    const counts = {}
    categories.forEach((c) => { counts[c] = 0 })
    skills.forEach((s) => { if (counts[s.category] != null) counts[s.category]++ })
    return counts
  }, [skills])

  const filteredSkills = useMemo(() => skills.filter((skill) => {
    const q = searchTerm.toLowerCase()
    const matchesSearch = skill.skillName?.toLowerCase().includes(q) || skill.category?.toLowerCase().includes(q)
    const matchesCategory = categoryFilter === 'ALL' || skill.category === categoryFilter
    return matchesSearch && matchesCategory
  }), [skills, searchTerm, categoryFilter])

  const avgTraining = useMemo(() => {
    if (!skills.length) return 0
    return Math.round(skills.reduce((sum, s) => sum + (s.avgTrainingDays || 0), 0) / skills.length)
  }, [skills])

  const openCreateSkill = () => { setEditingSkill(null); setFormSkill(emptySkill); setFormOpen(true) }
  const openEditSkill = (skill) => {
    setEditingSkill(skill)
    setFormSkill({ skillName: skill.skillName, category: skill.category || 'OTHER', avgTrainingDays: skill.avgTrainingDays || 14 })
    setFormOpen(true)
  }
  const closeForm = () => { setFormOpen(false); setEditingSkill(null); setFormSkill(emptySkill); setSaveError('') }

  const handleSaveSkill = async (e) => {
    e.preventDefault()
    setSaving(true)
    setSaveError('')
    const payload = sanitizePayload({ ...formSkill, avgTrainingDays: Number(formSkill.avgTrainingDays) })
    try {
      if (editingSkill) await skillAPI.update(editingSkill.id, payload)
      else await skillAPI.create(payload)
      await loadSkills()
      closeForm()
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Failed to save skill.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSkill = async (skillId) => {
    if (!window.confirm('Delete this skill?')) return
    try { await skillAPI.delete(skillId); await loadSkills() }
    catch (error) { console.error('Failed to delete skill:', error) }
  }

  const columns = [
    { key: 'skillName', header: 'Skill Name', sortable: true, render: (s) => <span className="font-medium text-gray-900 dark:text-gray-100">{s.skillName}</span> },
    { key: 'category', header: 'Category', sortable: true, render: (s) => <StatusBadge status={s.category} type="category" /> },
    { key: 'avgTrainingDays', header: 'Avg Training Days', sortable: true, render: (s) => `${s.avgTrainingDays ?? 0} days` },
    { key: 'createdAt', header: 'Created', sortable: true, render: (s) => formatDate(s.createdAt) },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => (
        <div className="flex items-center gap-1">
          {canEdit && (
            <>
              <button onClick={() => openEditSkill(s)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><Edit className="w-4 h-4 text-gray-600 dark:text-gray-400" /></button>
              <button onClick={() => handleDeleteSkill(s.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"><Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" /></button>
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Skills</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Master skill catalog — all fields from the skills table</p>
        </div>
        {canEdit && (
          <button onClick={openCreateSkill} className="flex items-center gap-2 bg-primary-600 dark:bg-primary-500 text-white px-4 py-2.5 rounded-xl hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors shadow-sm">
            <Plus className="w-4 h-4" /> Add Skill
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Sparkles} label="Total Skills" value={skills.length} color="primary" />
        <StatCard icon={Clock} label="Avg Training Days" value={avgTraining} subtext="Across all skills" color="blue" />
        <StatCard icon={LayoutGrid} label="Categories" value={categories.length} color="purple" />
        <StatCard icon={List} label="Filtered Results" value={filteredSkills.length} color="green" />
      </div>

      {loadError && <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl border border-red-200 dark:border-red-800/50">{loadError}</div>}

      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search skills by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 text-sm bg-white dark:bg-gray-700 dark:text-gray-100 outline-none transition-colors"
            />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-xl text-sm bg-white dark:bg-gray-700 dark:text-gray-100 outline-none transition-colors">
            <option value="ALL">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{formatLabel(c)}</option>)}
          </select>
          <div className="flex rounded-xl border border-gray-200 dark:border-gray-600 overflow-hidden">
            <button onClick={() => setViewMode('table')} className={`px-3 py-2.5 transition-colors ${viewMode === 'table' ? 'bg-primary-600 dark:bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
              <List className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode('cards')} className={`px-3 py-2.5 transition-colors ${viewMode === 'cards' ? 'bg-primary-600 dark:bg-primary-500 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <button onClick={() => setCategoryFilter('ALL')} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${categoryFilter === 'ALL' ? 'bg-gray-800 dark:bg-gray-600 text-white' : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'}`}>
            All ({skills.length})
          </button>
          {categories.map((cat) => (
            <button key={cat} onClick={() => setCategoryFilter(cat)} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${categoryFilter === cat ? 'bg-primary-600 dark:bg-primary-500 text-white' : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'}`}>
              {formatLabel(cat)} ({categoryCounts[cat]})
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'table' ? (
        <DataTable columns={columns} data={filteredSkills} pageSize={12} emptyMessage="No skills found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.length === 0 ? (
            <div className="col-span-full text-center py-16 text-gray-400 dark:text-gray-500">No skills found</div>
          ) : (
            filteredSkills.map((skill) => (
              <div key={skill.id} className={`bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-200 dark:border-gray-700 border-l-4 ${CATEGORY_COLORS[skill.category] || 'border-l-gray-400'} hover:shadow-md transition-shadow`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">{skill.skillName}</h3>
                    <div className="mt-2"><StatusBadge status={skill.category} type="category" /></div>
                  </div>
                  <div className="flex gap-1">
                    {canEdit && (
                      <>
                        <button onClick={() => openEditSkill(skill)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><Edit className="w-4 h-4 text-gray-600 dark:text-gray-400" /></button>
                        <button onClick={() => handleDeleteSkill(skill.id)} className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"><Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" /></button>
                      </>
                    )}
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex justify-between"><span>Avg Training</span><span className="font-medium text-gray-800 dark:text-gray-200">{skill.avgTrainingDays ?? 0} days</span></div>
                  <div className="flex justify-between"><span>Created</span><span className="font-medium text-gray-800 dark:text-gray-200">{formatDate(skill.createdAt)}</span></div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 backdrop-blur-sm p-4 transition-opacity">
          <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-white/20 dark:border-gray-700/50">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{editingSkill ? 'Edit Skill' : 'Add Skill'}</h2>
              <button onClick={closeForm} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><X className="w-5 h-5 text-gray-600 dark:text-gray-400" /></button>
            </div>
            <form onSubmit={handleSaveSkill} className="grid grid-cols-1 gap-4 p-6 bg-white dark:bg-gray-900">
              {saveError && <div className="bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg border border-red-200 dark:border-red-800/50">{saveError}</div>}
              <label className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
                Skill Name *
                <input required value={formSkill.skillName} onChange={(e) => setFormSkill((p) => ({ ...p, skillName: e.target.value }))} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2.5 outline-none focus:border-primary-500" />
              </label>
              <label className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
                Category
                <select value={formSkill.category} onChange={(e) => setFormSkill((p) => ({ ...p, category: e.target.value }))} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2.5 outline-none focus:border-primary-500">
                  {categories.map((c) => <option key={c} value={c}>{formatLabel(c)}</option>)}
                </select>
              </label>
              <label className="space-y-1.5 text-sm text-gray-700 dark:text-gray-300">
                Avg Training Days
                <input type="number" min="1" value={formSkill.avgTrainingDays} onChange={(e) => setFormSkill((p) => ({ ...p, avgTrainingDays: e.target.value }))} className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 px-4 py-2.5 outline-none focus:border-primary-500" />
              </label>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-800">
                <button type="button" onClick={closeForm} className="rounded-xl border border-gray-200 dark:border-gray-700 px-5 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-primary-600 dark:bg-primary-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700 dark:hover:bg-primary-600 disabled:opacity-50 transition-colors">
                  {saving ? 'Saving...' : editingSkill ? 'Update Skill' : 'Create Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
