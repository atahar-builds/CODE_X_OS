import React, { useEffect, useState } from 'react'
import Layout from '../components/shared/Layout'
import StatCard from '../components/shared/StatCard'
import ProgressRing from '../components/shared/ProgressRing'
import CountdownTimer from '../components/shared/CountdownTimer'
import api from '../utils/api'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const ROLE_META = {
  AI_ENGINEER:       { label: 'AI ENGINEER',       color: '#00d4ff', accent: 'cyan',    icon: '◈' },
  BACKEND_ENGINEER:  { label: 'BACKEND ENG',        color: '#7c3aed', accent: 'violet',  icon: '◎' },
  FRONTEND_ENGINEER: { label: 'FRONTEND ENG',       color: '#10b981', accent: 'emerald', icon: '◉' },
  DATA_ENGINEER:     { label: 'DATA ENGINEER',      color: '#f43f5e', accent: 'rose',    icon: '▣' },
}

function RolePanel({ panel, onUnlock, onToggleMission }) {
  const meta = ROLE_META[panel.role]
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="panel border-l-2 overflow-hidden" style={{ borderLeftColor: meta.color }}>
      {/* Panel header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/20 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <span className="text-lg" style={{ color: meta.color }}>{meta.icon}</span>
          <div>
            <div className="font-mono text-xs font-semibold tracking-wider" style={{ color: meta.color }}>
              {meta.label}
            </div>
            <div className="text-dim font-mono text-[10px]">
              {panel.stats.totalUsers} operators · {panel.stats.completedTasks}/{panel.stats.totalTasks} tasks
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {panel.stats.lockedUsers > 0 && (
            <span className="badge-red">🔒 {panel.stats.lockedUsers} LOCKED</span>
          )}
          {panel.stats.escalatedUsers > 0 && (
            <span className="badge-yellow">🚨 {panel.stats.escalatedUsers} ESCALATED</span>
          )}
          <div className="text-dim font-mono text-xs">{panel.stats.avgProgress}%</div>
          <span className="text-dim font-mono text-xs">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 pb-2">
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${panel.stats.avgProgress}%`,
              background: `linear-gradient(90deg, ${meta.color}88, ${meta.color})`
            }}
          />
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-border">
          {/* Users in this role */}
          <div className="p-4 space-y-3">
            <div className="text-dim font-mono text-[10px] tracking-widest mb-2">OPERATORS</div>
            {panel.users.map(u => (
              <div key={u.id} className="bg-surface rounded p-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-white font-mono text-xs font-semibold">{u.name}</span>
                    {u.lockStatus?.isLocked && <span className="badge-red text-[10px]">🔒 LOCKED</span>}
                    {u.escalationFlag && <span className="badge-yellow text-[10px]">🚨</span>}
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-mono text-dim">
                    <span className="text-cyan">{u.score} pts</span>
                    <span>{u.currentStreak}🔥 streak</span>
                    <span className="text-rose">-{u.penaltyPoints} pen</span>
                    <span>{u.totalTasksCompleted}/{u.totalTasksAssigned} tasks</span>
                  </div>
                  {u.lockStatus?.isLocked && u.lockStatus?.unlockAt && (
                    <div className="text-rose font-mono text-[10px] mt-0.5">
                      Unlocks: {format(new Date(u.lockStatus.unlockAt), 'MMM d, HH:mm')}
                    </div>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {u.lockStatus?.isLocked && (
                    <button
                      onClick={() => onUnlock(u.id, u.name)}
                      className="btn-danger text-[10px] px-2 py-1"
                    >
                      UNLOCK
                    </button>
                  )}
                  <button
                    onClick={() => onToggleMission(u.id, u.name)}
                    className="btn-ghost text-[10px] px-2 py-1"
                  >
                    ⚡
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Tasks for this role */}
          {panel.tasks.length > 0 && (
            <div className="border-t border-border p-4">
              <div className="text-dim font-mono text-[10px] tracking-widest mb-2">TASKS</div>
              <div className="space-y-2">
                {panel.tasks.slice(0, 5).map(task => (
                  <div key={task._id} className="flex items-center justify-between gap-2 bg-surface rounded p-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-mono text-[11px] truncate">{task.title}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`font-mono text-[10px] ${
                          task.status === 'COMPLETED' ? 'text-emerald' :
                          task.status === 'MISSED' ? 'text-rose' : 'text-ghost'
                        }`}>{task.status}</span>
                      </div>
                    </div>
                    <CountdownTimer deadline={task.deadline} compact />
                  </div>
                ))}
                {panel.tasks.length > 5 && (
                  <div className="text-dim font-mono text-[10px] text-center">
                    +{panel.tasks.length - 5} more tasks
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function CEODashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('OVERVIEW')

  const fetchCEO = async () => {
    try {
      const { data: res } = await api.get('/dashboard/ceo')
      setData(res)
    } catch (err) {
      toast.error('Failed to load CEO dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCEO() }, [])

  const handleUnlock = async (userId, name) => {
    try {
      await api.post(`/dashboard/ceo/unlock/${userId}`)
      toast.success(`${name} unlocked`)
      fetchCEO()
    } catch {
      toast.error('Failed to unlock user')
    }
  }

  const handleToggleMission = async (userId, name) => {
    try {
      const { data: res } = await api.post(`/dashboard/ceo/mission/${userId}`)
      toast.success(`Mission mode ${res.missionMode ? 'ON' : 'OFF'} for ${name}`)
      fetchCEO()
    } catch {
      toast.error('Failed to toggle mission mode')
    }
  }

  if (loading) {
    return (
      <Layout title="MISSION CONTROL" subtitle="CEO — All Systems">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border border-amber/30 border-t-amber rounded-full animate-spin" />
        </div>
      </Layout>
    )
  }

  const { panels = [], globalStats = {} } = data || {}
  const tabs = ['OVERVIEW', 'AI_ENGINEER', 'BACKEND_ENGINEER', 'FRONTEND_ENGINEER', 'DATA_ENGINEER']

  return (
    <Layout title="MISSION CONTROL" subtitle="CEO — Full Visibility Mode">

      {/* Global stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="TEAM SIZE" value={globalStats.totalTeamMembers || 0} accent="cyan" icon="◈" />
        <StatCard
          label="LOCKED NOW"
          value={globalStats.lockedMembers || 0}
          accent={globalStats.lockedMembers > 0 ? 'rose' : 'ghost'}
          icon="🔒"
        />
        <StatCard
          label="ESCALATED"
          value={globalStats.escalatedMembers || 0}
          accent={globalStats.escalatedMembers > 0 ? 'amber' : 'ghost'}
          icon="🚨"
        />
        <StatCard label="AVG SCORE" value={globalStats.avgTeamScore || 0} accent="emerald" icon="▲" />
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              btn text-[10px] py-1.5 px-3 whitespace-nowrap flex-shrink-0
              ${activeTab === tab
                ? 'border-amber/40 text-amber bg-amber/10'
                : 'border-border text-dim bg-transparent hover:text-ghost'
              }
            `}
          >
            {tab === 'OVERVIEW' ? '⬡ OVERVIEW' : ROLE_META[tab]?.icon + ' ' + ROLE_META[tab]?.label}
          </button>
        ))}
      </div>

      {activeTab === 'OVERVIEW' ? (
        // All panels stacked
        <div className="space-y-3">
          {panels.map(panel => (
            <RolePanel
              key={panel.role}
              panel={panel}
              onUnlock={handleUnlock}
              onToggleMission={handleToggleMission}
            />
          ))}
        </div>
      ) : (
        // Single role expanded
        <div>
          {panels.filter(p => p.role === activeTab).map(panel => (
            <div key={panel.role}>
              {/* Role stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <StatCard label="TOTAL TASKS" value={panel.stats.totalTasks} accent="cyan" />
                <StatCard label="COMPLETED" value={panel.stats.completedTasks} accent="emerald" />
                <StatCard label="MISSED" value={panel.stats.missedTasks} accent="rose" />
                <StatCard label="AVG PROGRESS" value={`${panel.stats.avgProgress}%`} accent="amber" />
              </div>

              {/* Users detail */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                {panel.users.map(u => (
                  <div key={u.id} className="panel p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-white font-mono text-sm font-semibold">{u.name}</div>
                        <div className="text-dim font-mono text-[10px] mt-0.5">{u.email}</div>
                      </div>
                      <div className="flex gap-2">
                        {u.lockStatus?.isLocked && (
                          <button onClick={() => handleUnlock(u.id, u.name)} className="btn-danger text-[10px] px-2 py-1">
                            UNLOCK
                          </button>
                        )}
                        <button onClick={() => handleToggleMission(u.id, u.name)} className="btn-ghost text-[10px] px-2 py-1">
                          ⚡ MISSION
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      <div className="text-center">
                        <div className="text-cyan font-mono text-lg font-bold">{u.score}</div>
                        <div className="text-dim font-mono text-[10px]">SCORE</div>
                      </div>
                      <div className="text-center">
                        <div className="text-amber font-mono text-lg font-bold">{u.currentStreak}🔥</div>
                        <div className="text-dim font-mono text-[10px]">STREAK</div>
                      </div>
                      <div className="text-center">
                        <div className="text-rose font-mono text-lg font-bold">{u.missedDeadlines}</div>
                        <div className="text-dim font-mono text-[10px]">MISSED</div>
                      </div>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill bg-cyan"
                        style={{ width: `${u.progressPercentage || 0}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="text-dim font-mono text-[10px]">PROGRESS</span>
                      <span className="text-cyan font-mono text-[10px]">{u.progressPercentage || 0}%</span>
                    </div>
                    {u.lockStatus?.isLocked && (
                      <div className="mt-2 p-2 bg-rose/5 border border-rose/20 rounded text-rose font-mono text-[10px]">
                        🔒 {u.lockStatus.lockReason}
                      </div>
                    )}
                    {u.escalationFlag && (
                      <div className="mt-2 p-2 bg-amber/5 border border-amber/20 rounded text-amber font-mono text-[10px]">
                        🚨 ESCALATION ACTIVE
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* All tasks for this role */}
              <div className="panel">
                <div className="flex items-center gap-2 p-4 border-b border-border">
                  <span style={{ color: ROLE_META[activeTab]?.color }} className="text-xs">◈</span>
                  <span className="text-white font-mono text-xs font-semibold tracking-wider">ALL TASKS</span>
                </div>
                <div className="divide-y divide-border">
                  {panel.tasks.map(task => (
                    <div key={task._id} className="p-4 flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-mono text-xs font-medium truncate">{task.title}</div>
                        <div className="flex items-center gap-2 mt-1 text-[10px] font-mono">
                          <span className={
                            task.status === 'COMPLETED' ? 'text-emerald' :
                            task.status === 'MISSED' ? 'text-rose' :
                            task.status === 'IN_PROGRESS' ? 'text-cyan' : 'text-ghost'
                          }>{task.status}</span>
                          <span className="text-dim">·</span>
                          <span className="text-dim">{task.phase}</span>
                          <span className="text-dim">·</span>
                          <span className={`${task.priority === 'CRITICAL' ? 'text-rose' : task.priority === 'HIGH' ? 'text-amber' : 'text-ghost'}`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <CountdownTimer deadline={task.deadline} compact />
                        <div className="text-dim font-mono text-[10px] mt-0.5">
                          {format(new Date(task.deadline), 'MMM d')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  )
}
