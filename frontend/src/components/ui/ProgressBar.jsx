export default function ProgressBar({ value, size = 'md', showLabel = true, color }) {
  const pct = Math.min(100, Math.max(0, value || 0))
  const autoColor =
    pct >= 80 ? 'bg-green-500' :
    pct >= 60 ? 'bg-blue-500' :
    pct >= 40 ? 'bg-yellow-500' : 'bg-gray-400'
  const barColor = color || autoColor
  const height = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2'

  return (
    <div className="flex items-center gap-2">
      <div className={`flex-1 bg-gray-100 rounded-full overflow-hidden ${height}`}>
        <div
          className={`${height} ${barColor} rounded-full transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-semibold text-gray-700 w-10 text-right">{Math.round(pct)}%</span>
      )}
    </div>
  )
}
