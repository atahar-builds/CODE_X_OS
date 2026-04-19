import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const ROLE_COLORS = {
  CEO: 'text-amber',
  AI_ENGINEER: 'text-cyan',
  BACKEND_ENGINEER: 'text-violet',
  FRONTEND_ENGINEER: 'text-emerald',
  DATA_ENGINEER: 'text-rose'
}

const ROLE_LABELS = {
  CEO: 'CEO',
  AI_ENGINEER: 'AI ENGINEER',
  BACKEND_ENGINEER: 'BACKEND ENG',
  FRONTEND_ENGINEER: 'FRONTEND ENG',
  DATA_ENGINEER: 'DATA ENGINEER'
}

export default function Sidebar() {
  const { user, logout, isCEO, isLocked } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const roleColor = ROLE_COLORS[user?.role] || 'text-ghost'

  const navItems = isCEO ? [
    { to: '/ceo', label: 'MISSION CTRL', icon: '⬡' },
    { to: '/tasks', label: 'ALL TASKS', icon: '◈' },
    { to: '/resources', label: 'RESOURCES', icon: '◉' },
    { to: '/leaderboard', label: 'LEADERBOARD', icon: '▲' },
  ] : [
    { to: '/dashboard', label: 'DASHBOARD', icon: '⬡' },
    { to: '/tasks', label: 'MY TASKS', icon: '◈', locked: isLocked },
    { to: '/resources', label: 'RESOURCES', icon: '◉', locked: isLocked },
    { to: '/leaderboard', label: 'LEADERBOARD', icon: '▲' },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className={`
      flex flex-col h-screen bg-deep border-r border-border
      transition-all duration-300 relative
      ${collapsed ? 'w-14' : 'w-52'}
    `}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
        <div className="w-7 h-7 rounded border border-cyan/50 flex items-center justify-center bg-cyan/10 flex-shrink-0">
          <span className="text-cyan text-sm font-mono font-bold">X</span>
        </div>
        {!collapsed && (
          <div>
            <div className="text-white font-mono text-xs font-semibold tracking-wider">CODE X OS</div>
            <div className="text-dim font-mono text-[10px] tracking-widest">v1.0.0</div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto text-dim hover:text-ghost transition-colors"
        >
          <span className="font-mono text-xs">{collapsed ? '→' : '←'}</span>
        </button>
      </div>

      {/* User identity */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-border">
          <div className={`font-mono text-xs ${roleColor} tracking-wider mb-0.5`}>
            {ROLE_LABELS[user?.role]}
          </div>
          <div className="text-white text-xs font-semibold truncate">{user?.name}</div>
          {isLocked && (
            <div className="mt-1 flex items-center gap-1 text-rose text-[10px] font-mono">
              <span>🔒</span> LOCKED
            </div>
          )}
          {user?.missionMode && (
            <div className="mt-1 flex items-center gap-1 text-amber text-[10px] font-mono">
              <span>⚡</span> MISSION MODE
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.locked ? '#' : item.to}
            onClick={(e) => item.locked && e.preventDefault()}
            className={({ isActive }) => `
              flex items-center gap-2.5 px-3 py-2.5 rounded transition-all duration-150
              font-mono text-xs tracking-wider select-none
              ${item.locked
                ? 'text-dim cursor-not-allowed opacity-50'
                : isActive
                  ? 'bg-cyan/10 text-cyan border border-cyan/20'
                  : 'text-ghost hover:text-white hover:bg-muted/50 border border-transparent'
              }
            `}
          >
            <span className="text-sm flex-shrink-0">{item.locked ? '🔒' : item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Stats strip */}
      {!collapsed && (
        <div className="px-4 py-3 border-t border-border space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-dim font-mono text-[10px]">SCORE</span>
            <span className="text-cyan font-mono text-xs font-semibold">{user?.score || 0}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-dim font-mono text-[10px]">STREAK</span>
            <span className="text-amber font-mono text-xs">
              {user?.currentStreak || 0} 🔥
            </span>
          </div>
          {(user?.penaltyPoints || 0) > 0 && (
            <div className="flex justify-between items-center">
              <span className="text-dim font-mono text-[10px]">PENALTY</span>
              <span className="text-rose font-mono text-xs">-{user?.penaltyPoints}</span>
            </div>
          )}
        </div>
      )}

      {/* Logout */}
      <button
        onClick={handleLogout}
        className={`
          flex items-center gap-2 px-4 py-3 border-t border-border
          text-dim hover:text-rose transition-colors font-mono text-xs
          ${collapsed ? 'justify-center' : ''}
        `}
      >
        <span>⏏</span>
        {!collapsed && <span>LOGOUT</span>}
      </button>
    </aside>
  )
}
