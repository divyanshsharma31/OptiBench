import logo from '../assets/optibench-circle.png'

export default function Logo({ className = '', compact = false }) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className={compact ? 'w-10 h-10 rounded-full overflow-hidden' : 'w-14 h-14 rounded-full overflow-hidden'}>
        <img
          src={logo}
          alt="OptiBench logo"
          className="w-full h-full object-cover"
        />
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className="font-extrabold tracking-tight text-2xl">
            <span className="text-slate-950">Opti</span>
            <span className="text-emerald-500">Bench</span>
          </span>
          <span className="text-xs uppercase tracking-[0.24em] text-slate-500 mt-1">
            Smart Workforce Intelligence
          </span>
        </div>
      )}
    </div>
  )
}
