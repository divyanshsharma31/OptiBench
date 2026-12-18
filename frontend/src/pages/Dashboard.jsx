import { useEffect, useState } from 'react'
import { Users, Briefcase, TrendingUp, AlertTriangle, RefreshCw, Sparkles, Clock, DollarSign, Target, Zap, AlertCircle, ArrowRight, Calendar, UserCheck } from 'lucide-react'
import { dashboardAPI, getApiErrorMessage } from '../lib/api'
import { formatCurrency } from '../lib/format'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)
  const [employeesAttention, setEmployeesAttention] = useState([])
  const [benchAging, setBenchAging] = useState(null)
  const [aiInsights, setAiInsights] = useState([])
  const [skillGaps, setSkillGaps] = useState([])
  const [costSavings, setCostSavings] = useState([])
  const [upcomingBench, setUpcomingBench] = useState([])
  const [hiringRecommendations, setHiringRecommendations] = useState([])
  const [employeeReplacements, setEmployeeReplacements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [benchExperienceFilter, setBenchExperienceFilter] = useState('ALL')

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    setError('')

    try {
      const [
        summaryRes,
        attentionRes,
        agingRes,
        insightsRes,
        gapsRes,
        savingsRes,
        upcomingRes,
        hiringRes,
        replacementsRes
      ] = await Promise.all([
        dashboardAPI.getSummary(),
        dashboardAPI.getEmployeesAttention(),
        dashboardAPI.getBenchAging(),
        dashboardAPI.getAIInsights(),
        dashboardAPI.getSkillGaps(),
        dashboardAPI.getCostSavings(),
        dashboardAPI.getUpcomingBench(),
        dashboardAPI.getHiringRecommendations(),
        dashboardAPI.getEmployeeReplacements()
      ])

      setSummary(summaryRes.data)
      setEmployeesAttention(attentionRes.data || [])
      setBenchAging(agingRes.data)
      setAiInsights(insightsRes.data || [])
      setSkillGaps(gapsRes.data || [])
      setCostSavings(savingsRes.data || [])
      setUpcomingBench(upcomingRes.data || [])
      setHiringRecommendations(hiringRes.data || [])
      setEmployeeReplacements(replacementsRes.data || [])
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard data'))
    } finally {
      setLoading(false)
    }
  }

  const stats = summary ? [
    {
      label: 'Bench Employees',
      value: summary.benchEmployees,
      subtext: `${summary.activeEmployees} active`,
      icon: Users,
      color: 'blue',
    },
    {
      label: 'Open Projects',
      value: summary.openProjects,
      subtext: 'Available for allocation',
      icon: Briefcase,
      color: 'purple',
    },
    {
      label: 'Monthly Bench Cost',
      value: formatCurrency(summary.monthlyBenchCost),
      subtext: 'Bench workforce cost',
      icon: DollarSign,
      color: 'red',
    },
    {
      label: 'Skill Coverage',
      value: summary.skillCoverage,
      subtext: `${summary.benchRisk}% bench risk`,
      icon: Sparkles,
      color: 'green',
    },
  ] : []

  const getAttentionColor = (type) => {
    switch (type) {
      case 'CRITICAL': return 'border-red-300 bg-red-50 dark:border-red-500/30 dark:bg-red-900/20'
      case 'UPSKILL': return 'border-amber-300 bg-amber-50 dark:border-amber-500/30 dark:bg-amber-900/20'
      default: return 'border-yellow-300 bg-yellow-50 dark:border-yellow-500/30 dark:bg-yellow-900/20'
    }
  }

  const filteredUpcomingBench = upcomingBench.filter((emp) => {
    if (benchExperienceFilter === 'FRESHER') return (emp.experience ?? 0) < 2
    if (benchExperienceFilter === 'EXPERIENCED') return (emp.experience ?? 0) >= 2
    return true
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 transition-colors"> Workforce Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1"></p>
        </div>
        <button
          onClick={loadDashboardData}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 transition hover:border-primary-300 dark:hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 shadow-sm"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh data
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-red-700 dark:text-red-400 transition-colors">{error}</div>
      )}

      {loading ? (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800 p-6 text-sm text-gray-500 dark:text-gray-400 shadow-sm transition-colors">Loading the latest workforce data…</div>
      ) : (
        <>
          {/* Top Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="rounded-xl border border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-800/80 backdrop-blur-sm p-5 shadow-sm transition-colors duration-200">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                      <p className="mt-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">{stat.value}</p>
                      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">{stat.subtext}</p>
                    </div>
                    <div className={`rounded-lg p-2.5 ${
                      stat.color === 'blue' ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 
                      stat.color === 'purple' ? 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' : 
                      stat.color === 'red' ? 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400' : 
                      'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Second Row */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* AI Match Recommendations */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-200">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">AI Match Recommendations</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Top employee-project matches</p>
                </div>
                <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="space-y-3">
                {aiInsights.slice(0, 3).map((insight, idx) => (
                  <div key={idx} className="flex items-start gap-3 rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 p-3 transition-colors">
                    <Zap className="h-5 w-5 text-yellow-500 dark:text-yellow-400 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-200">{insight.insight}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Impact: {insight.impact}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Project Demand */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-200">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Project Demand</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Skill requirements analysis</p>
                </div>
                <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="space-y-4">
                {skillGaps.slice(0, 4).map((gap) => (
                  <div key={gap.skillName}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-200">{gap.skillName}</span>
                      <span className="text-gray-500 dark:text-gray-400">Required: {gap.required} | Available: {gap.available}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                      <div className="h-full rounded-full bg-blue-600 dark:bg-blue-500" style={{ width: `${Math.min(100, (gap.available / gap.required) * 100)}%` }} />
                    </div>
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">Gap: {gap.gap}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill Gap */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-200">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Skill Gap Analysis</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Critical skill shortages</p>
                </div>
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400" />
              </div>
              <div className="space-y-3">
                {skillGaps.filter(g => g.gap > 0).slice(0, 5).map((gap) => (
                  <div key={gap.skillName} className="flex items-center justify-between rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 p-3 transition-colors">
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-200">{gap.skillName}</span>
                    <span className="text-sm font-semibold text-red-600 dark:text-red-400">-{gap.gap}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Third Row */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Employees Requiring Attention */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-200">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Employees Requiring Attention ⭐⭐⭐⭐⭐</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Performance and bench alerts</p>
                </div>
                <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-500" />
              </div>
              <div className="space-y-3">
                {employeesAttention.slice(0, 5).map((emp) => (
                  <div key={emp.employeeId} className={`rounded-lg border-2 transition-colors ${getAttentionColor(emp.attentionType)} p-4`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-100">⚠ {emp.employeeName}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{emp.designation}</p>
                        {emp.performanceScore && <p className="text-sm text-red-600 dark:text-red-400">Performance ↓ {emp.performanceScore}%</p>}
                        {emp.benchDays > 0 && <p className="text-sm text-gray-600 dark:text-gray-400">Bench Days : {emp.benchDays}</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-200">Recommendation</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">→ {emp.recommendation}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Upcoming Bench Employees */}
            <div className="rounded-xl border border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-200">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Upcoming Bench Employees</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Employees becoming available soon</p>
                </div>
                <Calendar className="h-5 w-5 text-green-600 dark:text-green-500" />
              </div>
              <div className="mb-4 flex gap-2">
                {['ALL', 'FRESHER', 'EXPERIENCED'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setBenchExperienceFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      benchExperienceFilter === f
                        ? 'bg-primary-600 text-white dark:bg-primary-700 dark:text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700/50 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                  >
                    {f === 'ALL' ? 'All' : f === 'FRESHER' ? 'Fresher (<2 yrs)' : 'Experienced (2+ yrs)'}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                {filteredUpcomingBench.slice(0, 5).map((emp) => (
                  <div key={emp.employeeId} className="flex items-center justify-between rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 p-3 transition-colors">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-200">{emp.employeeName}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{emp.currentProject}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-green-600 dark:text-green-400">{emp.daysUntilAvailable} Days</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Available from {new Date(emp.availableFrom).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {false && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
              {/* AI Insights */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">AI Insights</h2>
                    <p className="text-sm text-gray-500">Intelligent recommendations</p>
                  </div>
                  <Sparkles className="h-5 w-5 text-purple-600" />
                </div>
                <div className="space-y-3">
                  {aiInsights.map((insight, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      <span className="text-purple-600">•</span>
                      <p className="text-gray-700">{insight.insight}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bench Aging */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Bench Aging</h2>
                    <p className="text-sm text-gray-500">Bench duration distribution</p>
                  </div>
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                {benchAging && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">0-30 Days</span>
                      <span className="text-sm font-semibold text-green-600">{benchAging.zeroToThirtyDays}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">31-60 Days</span>
                      <span className="text-sm font-semibold text-blue-600">{benchAging.thirtyOneToSixtyDays}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">61-90 Days</span>
                      <span className="text-sm font-semibold text-amber-600">{benchAging.sixtyOneToNinetyDays}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">90+ Days</span>
                      <span className="text-sm font-semibold text-red-600">{benchAging.ninetyPlusDays}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Hiring Recommendations */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">Hiring Recommendation</h2>
                    <p className="text-sm text-gray-500">Skill-based hiring needs</p>
                  </div>
                  <UserCheck className="h-5 w-5 text-green-600" />
                </div>
                <div className="space-y-3">
                  {hiringRecommendations.map((rec, idx) => (
                    <div key={idx} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                      <p className="font-medium text-gray-900">Need {rec.countNeeded} {rec.skillName}</p>
                      <p className="text-sm text-gray-600">Reason: {rec.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
