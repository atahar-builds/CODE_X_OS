import React, { useEffect, useState } from 'react'
import Layout from '../components/shared/Layout'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'

const ROLE_COLORS = {
  CEO: 'text-amber',
  AI_ENGINEER: 'text-cyan',
  BACKEND_ENGINEER: 'text-violet',
  FRONTEND_ENGINEER: 'text-emerald',
  DATA_ENGINEER: 'text-rose',
}

const RANK_ICONS = { 1: '🥇', 2: '🥈', 3: '🥉' }

export default function LeaderboardPage() {
  const { user } = useAuth()
  const [board, setBoard] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/leaderboard')
      .then(({ data }) => setBoard(data.leaderboard))
      .catch(() => toast.error('Failed to load leaderboard'))
      .finally(() => setLoading(false))
  }, [])

  const myEntry = board.find(e => e.isCurrentUser)

  return (
    <Layout title="LEADERBOARD" subtitle="Team performance ranking">

      {/* My position summary */}
      {myEntry && (
        <div className="panel border-cyan/30 bg-cyan/5 p-4 mb-6 flex items-center gap-4">
          <div className="text-3xl font-mono font-bold text-cyan">#{myEntry.rank}</div>
          <div className="flex-1">
            <div className="text-white font-mono text-sm font-semibold">{myEntry.name}</div>
            <div className={`font-mono text-xs ${ROLE_COLORS[myEntry.role]}`}>
              {myEntry.role.replace('_', ' ')}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-cyan font-mono text-xl font-bold">{myEntry.score}</div>
              <div className="text-dim font-mono text-[10px]">SCORE</div>
            </div>
            <div>
              <div className="text-amber font-mono text-xl font-bold">{myEntry.currentStreak}🔥</div>
              <div className="text-dim font-mono text-[10px]">STREAK</div>
            </div>
            <div>
              <div className="text-emerald font-mono text-xl font-bold">{myEntry.totalTasksCompleted}</div>
              <div className="text-dim font-mono text-[10px]">TASKS</div>
            </div>
          </div>
        </div>
      )}

      {/* Full leaderboard */}
      <div className="panel overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-surface border-b border-border text-dim font-mono text-[10px] tracking-widest">
          <div className="col-span-1">#</div>
          <div className="col-span-3">OPERATOR</div>
          <div className="col-span-2">ROLE</div>
          <div className="col-span-1 text-right">SCORE</div>
          <div className="col-span-1 text-right">STREAK</div>
          <div className="col-span-1 text-right">TASKS</div>
          <div className="col-span-1 text-right">MISSED</div>
          <div className="col-span-2 text-right">STATUS</div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-6 h-6 border border-cyan/30 border-t-cyan rounded-full animate-spin" />
          </div>
        ) : board.length === 0 ? (
          <div className="p-12 text-center text-dim font-mono text-sm">NO DATA</div>
        ) : (
          <div className="divide-y divide-border">
            {board.map((entry) => (
              <div
                key={entry.id}
                className={`
                  grid grid-cols-12 gap-2 px-4 py-3 items-center
                  transition-colors duration-150
                  ${entry.isCurrentUser
                    ? 'bg-cyan/5 border-l-2 border-l-cyan'
                    : 'hover:bg-muted/20'
                  }
                `}
              >
                {/* Rank */}
                <div className="col-span-1 font-mono text-sm font-bold">
                  {RANK_ICONS[entry.rank] || (
                    <span className="text-ghost">#{entry.rank}</span>
                  )}
                </div>

                {/* Name */}
                <div className="col-span-3">
                  <div className="flex items-center gap-2">
                    <div className="font-mono text-xs text-white font-semibold truncate">
                      {entry.name}
                      {entry.isCurrentUser && (
                        <span className="text-cyan text-[10px] ml-1">(YOU)</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Role */}
                <div className="col-span-2">
                  <span className={`font-mono text-[10px] ${ROLE_COLORS[entry.role]}`}>
                    {entry.role.replace('_ENGINEER', '').replace('_', ' ')}
                  </span>
                </div>

                {/* Score */}
                <div className="col-span-1 text-right">
                  <span className="font-mono text-sm font-bold text-cyan">{entry.score}</span>
                </div>

                {/* Streak */}
                <div className="col-span-1 text-right">
                  <span className="font-mono text-xs text-amber">
                    {entry.currentStreak > 0 ? `${entry.currentStreak}🔥` : '—'}
                  </span>
                </div>

                {/* Tasks completed */}
                <div className="col-span-1 text-right">
                  <span className="font-mono text-xs text-emerald">{entry.totalTasksCompleted}</span>
                </div>

                {/* Missed */}
                <div className="col-span-1 text-right">
                  <span className={`font-mono text-xs ${entry.missedDeadlines > 0 ? 'text-rose' : 'text-dim'}`}>
                    {entry.missedDeadlines || '—'}
                  </span>
                </div>

                {/* Status flags */}
                <div className="col-span-2 flex justify-end gap-1">
                  {entry.penaltyPoints > 0 && (
                    <span className="badge-red text-[9px]">-{entry.penaltyPoints}p</span>
                  )}
                  {entry.escalationFlag && (
                    <span className="badge-yellow text-[9px]">🚨</span>
                  )}
                  {!entry.escalationFlag && entry.missedDeadlines === 0 && entry.totalTasksCompleted > 0 && (
                    <span className="badge-green text-[9px]">CLEAN</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-[10px] font-mono text-dim">
        <span>🔥 Active streak</span>
        <span className="text-rose">🚨 Escalation active</span>
        <span className="badge-green">CLEAN = no penalties</span>
        <span>Score = task points × on-time bonus</span>
      </div>
    </Layout>
  )
}
