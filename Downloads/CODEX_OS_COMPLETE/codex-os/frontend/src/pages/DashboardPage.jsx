import React, { useEffect, useState } from 'react'
import Layout from '../components/shared/Layout'
import StatCard from '../components/shared/StatCard'
import ProgressRing from '../components/shared/ProgressRing'
import CountdownTimer from '../components/shared/CountdownTimer'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const ROLE_COLOR_HEX = {
  AI_ENGINEER: '#00d4ff',
  BACKEND_ENGINEER: '#7c3aed',
  FRONTEND_ENGINEER: '#10b981',
  DATA_ENGINEER: '#f43f5e',
  CEO: '#f59e0b'
}

const STATUS_BADGE = {
  COMPLETED: <span className="badge-green">✓ DONE</span>,
  PENDING: <span className="badge-ghost">◌ PENDING</span>,
  IN_PROGRESS: <span className="badge-cyan">◎ IN PROGRESS</span>,
  MISSED: <span className="badge-red">✗ MISSED</span>,
  LATE: <span className="badge-yellow">⚠ LATE</span>,
}

const PRIORITY_BADGE = {
  CRITICAL: <span className="badge-red">CRITICAL</span>,
  HIGH: <span className="badge-yellow">HIGH</span>,
  MEDIUM: <span className="badge-cyan">MEDIUM</span>,
  LOW: <span className="badge-ghost">LOW</span>,
}

export default function DashboardPage() {
  const { user, isLocked, refreshUser } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(null)

  const roleColor = ROLE_COLOR_HEX[user?.role] || '#00d4ff'

  const fetchDashboard = async () => {
    try {
      const { data: res } = await api.get('/dashboard/me')
      setData(res.dashboard)
    } catch (err) {
      toast.error('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchDashboard() }, [])

  const completeTask = async (taskId) => {
    if (isLocked) return toast.error('Account locked. Cannot complete tasks.')
    setCompleting(taskId)
    try {
      const { data: res } = await api.post(`/tasks/${taskId}/complete`)
      toast.success(`+${res.pointsEarned} pts — ${res.isOnTime ? '✓ ON TIME' : '⚠ LATE'}`)
      fetchDashboard()
      refreshUser()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete task')
    } finally {
      setCompleting(null)
    }
  }

  if (loading) {
    return (
      <Layout title="DASHBOARD" subtitle="Loading...">
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border border-cyan/30 border-t-cyan rounded-full animate-spin" />
        </div>
      </Layout>
    )
  }

  const { stats, tasks, upcomingDeadlines } = data || {}

  return (
    <Layout
      title={`${user?.role?.replace('_', ' ')} DASHBOARD`}
      subtitle={`Operator: ${user?.name}`}
    >
      {/* Lock warning */}
      {isLocked && (
        <div className="mb-6 p-4 rounded border border-rose/40 bg-rose/5 flex items-center gap-3">
          <span className="text-rose text-xl">🔒</span>
          <div>
            <div className="text-rose font-mono text-sm font-semibold">ACCOUNT LOCKED</div>
            <div className="text-ghost font-mono text-xs mt-0.5">
              {user?.lockStatus?.lockReason} — Unlocks: {user?.lockStatus?.unlockAt ? format(new Date(user.lockStatus.unlockAt), 'MMM d, HH:mm') : 'CEO override required'}
            </div>
          </div>
        </div>
      )}

      {/* Escalation warning */}
      {user?.escalationFlag && (
        <div className="mb-6 p-4 rounded border border-amber/40 bg-amber/5 flex items-center gap-3">
          <span className="text-amber text-xl">🚨</span>
          <div>
            <div className="text-amber font-mono text-sm font-semibold">ESCALATION FLAG ACTIVE</div>
            <div className="text-ghost font-mono text-xs mt-0.5">Performance review required. Contact CEO.</div>
          </div>
        </div>
      )}

      {/* Mission mode */}
      {user?.missionMode && (
        <div className="mb-6 p-3 rounded border border-amber/30 bg-amber/5 flex items-center gap-2">
          <span className="text-amber">⚡</span>
          <span className="text-amber font-mono text-xs tracking-wider">MISSION MODE ACTIVE — MAXIMUM EXECUTION</span>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard label="SCORE" value={user?.score || 0} accent="cyan" icon="◆" />
        <StatCard label="STREAK" value={`${user?.currentStreak || 0}🔥`} accent="amber" icon="▲" sub={`Best: ${user?.longestStreak || 0}`} />
        <StatCard label="PROGRESS" value={`${stats?.progressPercentage || 0}%`} accent="emerald" icon="◉" sub={`${stats?.completed}/${stats?.total} tasks`} />
        <StatCard label="PENALTIES" value={user?.penaltyPoints || 0} accent={user?.penaltyPoints > 0 ? 'rose' : 'ghost'} icon="⚠" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks */}
        <div className="lg:col-span-2">
          <div className="panel">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <span className="text-xs" style={{ color: roleColor }}>◈</span>
                <span className="text-white font-mono text-xs font-semibold tracking-wider">ASSIGNED TASKS</span>
              </div>
              <div className="flex gap-2 text-[10px] font-mono">
                <span className="text-emerald">{stats?.completed} done</span>
                <span className="text-dim">·</span>
                <span className="text-rose">{stats?.missed} missed</span>
              </div>
            </div>

            <div className="divide-y divide-border">
              {tasks?.length === 0 && (
                <div className="p-8 text-center text-dim font-mono text-xs">NO TASKS ASSIGNED</div>
              )}
              {tasks?.map((task) => (
                <div key={task._id} className="p-4 hover:bg-muted/20 transition-colors">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {STATUS_BADGE[task.status]}
                        {PRIORITY_BADGE[task.priority]}
                        <span className="badge-ghost text-[10px]">{task.phase}</span>
                      </div>
                      <div className="text-white font-mono text-sm font-medium truncate">{task.title}</div>
                      <p className="text-ghost text-xs mt-1 line-clamp-2 leading-relaxed">{task.description}</p>
                    </div>
                    {task.status !== 'COMPLETED' && task.status !== 'MISSED' && !isLocked && (
                      <button
                        onClick={() => completeTask(task._id)}
                        disabled={completing === task._id}
                        className="btn-cyan text-xs px-3 py-1.5 flex-shrink-0"
                      >
                        {completing === task._id ? '...' : 'COMPLETE'}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <CountdownTimer deadline={task.deadline} compact />
                    <span className="text-dim font-mono text-[10px]">
                      {format(new Date(task.deadline), 'MMM d, HH:mm')}
                    </span>
                  </div>

                  {/* Task resources */}
                  {task.resources?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {task.resources.map((r, i) => (
                        <a
                          key={i}
                          href={r.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] font-mono text-cyan/70 hover:text-cyan border border-cyan/15 hover:border-cyan/30 rounded px-1.5 py-0.5 transition-colors"
                        >
                          ↗ {r.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Progress ring */}
          <div className="panel p-4 flex flex-col items-center gap-3">
            <div className="text-dim font-mono text-[10px] tracking-widest self-start">OVERALL PROGRESS</div>
            <ProgressRing
              percentage={stats?.progressPercentage || 0}
              size={100}
              color={roleColor}
              label="COMPLETION"
            />
            <div className="w-full grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-emerald font-mono text-sm font-bold">{stats?.onTime || 0}</div>
                <div className="text-dim font-mono text-[10px]">ON TIME</div>
              </div>
              <div>
                <div className="text-amber font-mono text-sm font-bold">{stats?.late || 0}</div>
                <div className="text-dim font-mono text-[10px]">LATE</div>
              </div>
              <div>
                <div className="text-rose font-mono text-sm font-bold">{stats?.missed || 0}</div>
                <div className="text-dim font-mono text-[10px]">MISSED</div>
              </div>
            </div>
          </div>

          {/* Upcoming deadlines */}
          <div className="panel">
            <div className="flex items-center gap-2 p-3 border-b border-border">
              <span className="text-amber text-xs">⏱</span>
              <span className="text-white font-mono text-xs font-semibold">UPCOMING (72H)</span>
            </div>
            <div className="divide-y divide-border">
              {upcomingDeadlines?.length === 0 && (
                <div className="p-4 text-center text-dim font-mono text-[10px]">NO URGENT DEADLINES</div>
              )}
              {upcomingDeadlines?.map((task) => (
                <div key={task._id} className="p-3">
                  <div className="text-white font-mono text-xs truncate mb-1">{task.title}</div>
                  <CountdownTimer deadline={task.deadline} compact />
                </div>
              ))}
            </div>
          </div>

          {/* Resources quick links */}
          <div className="panel">
            <div className="flex items-center gap-2 p-3 border-b border-border">
              <span className="text-violet text-xs">◉</span>
              <span className="text-white font-mono text-xs font-semibold">RESOURCES ({data?.resourceCount || 0})</span>
            </div>
            <div className="p-3">
              <a href="/resources" className="btn-ghost w-full justify-center text-xs py-2">
                VIEW ALL RESOURCES →
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
