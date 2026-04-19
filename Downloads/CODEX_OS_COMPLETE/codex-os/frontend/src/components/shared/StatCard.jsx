import React from 'react'

export default function StatCard({ label, value, sub, accent = 'cyan', icon, glow = false }) {
  const accentMap = {
    cyan: 'text-cyan border-cyan/20 bg-cyan/5',
    violet: 'text-violet border-violet/20 bg-violet/5',
    emerald: 'text-emerald border-emerald/20 bg-emerald/5',
    amber: 'text-amber border-amber/20 bg-amber/5',
    rose: 'text-rose border-rose/20 bg-rose/5',
    ghost: 'text-ghost border-border bg-transparent',
  }

  return (
    <div className={`
      panel p-4 flex flex-col gap-1
      ${glow ? `glow-${accent}` : ''}
      transition-all duration-200 hover:border-opacity-50
    `}>
      <div className="flex items-center justify-between">
        <span className="text-dim font-mono text-[10px] tracking-widest uppercase">{label}</span>
        {icon && <span className="text-xs opacity-60">{icon}</span>}
      </div>
      <div className={`text-2xl font-mono font-bold ${accentMap[accent].split(' ')[0]}`}>
        {value}
      </div>
      {sub && <div className="text-dim font-mono text-[10px]">{sub}</div>}
    </div>
  )
}
