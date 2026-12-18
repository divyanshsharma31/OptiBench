const STATUS_STYLES = {
  BENCH: 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-800 dark:text-yellow-500 ring-yellow-200 dark:ring-yellow-500/20',
  ALLOCATED: 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-500 ring-green-200 dark:ring-green-500/20',
  TRAINING: 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-500 ring-blue-200 dark:ring-blue-500/20',
  NOTICE_PERIOD: 'bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-500 ring-red-200 dark:ring-red-500/20',
  OPEN: 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-500 ring-green-200 dark:ring-green-500/20',
  IN_PROGRESS: 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-500 ring-blue-200 dark:ring-blue-500/20',
  COMPLETED: 'bg-gray-100 dark:bg-gray-500/10 text-gray-700 dark:text-gray-400 ring-gray-200 dark:ring-gray-500/20',
  ON_HOLD: 'bg-orange-100 dark:bg-orange-500/10 text-orange-800 dark:text-orange-500 ring-orange-200 dark:ring-orange-500/20',
  DRAFT: 'bg-gray-100 dark:bg-gray-500/10 text-gray-600 dark:text-gray-400 ring-gray-200 dark:ring-gray-500/20',
  HIGH: 'bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-500 ring-red-200 dark:ring-red-500/20',
  MEDIUM: 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-800 dark:text-yellow-500 ring-yellow-200 dark:ring-yellow-500/20',
  LOW: 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-500 ring-green-200 dark:ring-green-500/20',
  Ready: 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-500 ring-green-200 dark:ring-green-500/20',
  Close: 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-500 ring-blue-200 dark:ring-blue-500/20',
  Trainable: 'bg-yellow-100 dark:bg-yellow-500/10 text-yellow-800 dark:text-yellow-500 ring-yellow-200 dark:ring-yellow-500/20',
  Waitlisted: 'bg-orange-100 dark:bg-orange-500/10 text-orange-800 dark:text-orange-500 ring-orange-200 dark:ring-orange-500/20',
  'Not Recommended': 'bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-500 ring-red-200 dark:ring-red-500/20',
}

const CATEGORY_STYLES = {
  FRONTEND: 'bg-purple-100 dark:bg-purple-500/10 text-purple-800 dark:text-purple-400 ring-purple-200 dark:ring-purple-500/20',
  BACKEND: 'bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-400 ring-indigo-200 dark:ring-indigo-500/20',
  CLOUD: 'bg-sky-100 dark:bg-sky-500/10 text-sky-800 dark:text-sky-400 ring-sky-200 dark:ring-sky-500/20',
  DATABASE: 'bg-teal-100 dark:bg-teal-500/10 text-teal-800 dark:text-teal-400 ring-teal-200 dark:ring-teal-500/20',
  DEVOPS: 'bg-orange-100 dark:bg-orange-500/10 text-orange-800 dark:text-orange-400 ring-orange-200 dark:ring-orange-500/20',
  SOFT_SKILLS: 'bg-pink-100 dark:bg-pink-500/10 text-pink-800 dark:text-pink-400 ring-pink-200 dark:ring-pink-500/20',
  OTHER: 'bg-gray-100 dark:bg-gray-500/10 text-gray-700 dark:text-gray-400 ring-gray-200 dark:ring-gray-500/20',
}

export function StatusBadge({ status, type = 'status' }) {
  if (!status) return <span className="text-gray-400">—</span>
  const styles = type === 'category' ? CATEGORY_STYLES : STATUS_STYLES
  const style = styles[status] || 'bg-gray-100 dark:bg-gray-500/10 text-gray-700 dark:text-gray-400 ring-gray-200 dark:ring-gray-500/20'
  const label = status.replace(/_/g, ' ')

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${style}`}>
      {label}
    </span>
  )
}
