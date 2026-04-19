import React from 'react'

export default function ProgressRing({ percentage = 0, size = 80, stroke = 6, color = '#00d4ff', label }) {
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percentage / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Track */}
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke="#1e1e2e" strokeWidth={stroke}
          />
          {/* Fill */}
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none" stroke={color} strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-white font-bold" style={{ fontSize: size * 0.18 }}>
            {percentage}%
          </span>
        </div>
      </div>
      {label && <span className="text-dim font-mono text-[10px] tracking-wider">{label}</span>}
    </div>
  )
}
