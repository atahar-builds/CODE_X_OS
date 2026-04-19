import React, { useEffect, useState } from 'react'
import Layout from '../components/shared/Layout'
import CountdownTimer from '../components/shared/CountdownTimer'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

const STATUS_CONFIG = {
  COMPLETED: { label: 'DONE',        cls: 'badge-green',  dot: 'bg-emerald' },
  PENDING:   { label: 'PENDING',     cls: 'badge-ghost',  dot: 'bg-dim' },
  IN_PROGRESS:{ label: 'IN PROGRESS',cls: 'badge-cyan',   dot: 'bg-cyan' },
  MISSED:    { label: 'MISSED',      cls: 'badge-red',    dot: 'bg-rose' },
  LATE:      { label: 'LATE',        cls: 'badge-yellow', dot: 'bg-amber' },
}

const PRIORITY_CONFIG = {
  CRITICAL: 'text-rose',
  HIGH:     'text-amber',
  MEDIUM:   'text-cyan',
  LOW:      'text-dim',
}

function CreateTaskModal({ users, onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '', description: '', assignedTo: '', deadline: '',
    phase: 'WEEK_1', priority: 'MEDIUM', pointsValue: 10,
    resources: []
  })
  const [resForm, setResForm] = useState({ title: '', url: '', type: 'DOCS' })
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const addResource = () => {
    if (!resForm.title || !resForm.url) return
    setForm(p => ({ ...p, resources: [...p.resources, { ...resForm }] }))
    setResForm({ title: '', url: '', type: 'DOCS' })
  }

  const removeResource = (i) => {
    setForm(p => ({ ...p, resources: p.resources.filter((_, idx) => idx !== i) }))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title || !form.assignedTo || !form.deadline) return toast.error('Required fields missing')
    setLoading(true)
    try {
      await api.post('/tasks', form)
      toast.success('Task created')
      onCreated()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(10,10,15,0.85)' }}>
      <div className="panel w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="text-white font-mono text-sm font-semibold">CREATE TASK</span>
          <button onClick={onClose} className="text-dim hover:text-white font-mono text-lg">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">TITLE</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="Task title" className="input" />
          </div>
          <div>
            <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">DESCRIPTION</label>
            <textarea name="description" value={form.description} onChange={handleChange}
              placeholder="Detailed task description..." rows={3}
              className="input resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">ASSIGN TO</label>
              <select name="assignedTo" value={form.assignedTo} onChange={handleChange} className="input">
                <option value="">Select operator...</option>
                {users.filter(u => u.role !== 'CEO').map(u => (
                  <option key={u._id} value={u._id}>{u.name} ({u.role.replace('_ENGINEER', '')})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">DEADLINE</label>
              <input name="deadline" type="datetime-local" value={form.deadline} onChange={handleChange} className="input" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">PHASE</label>
              <select name="phase" value={form.phase} onChange={handleChange} className="input">
                {['WEEK_1','WEEK_2','WEEK_3','WEEK_4','PHASE_1','PHASE_2','PHASE_3','PHASE_4'].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">PRIORITY</label>
              <select name="priority" value={form.priority} onChange={handleChange} className="input">
                {['LOW','MEDIUM','HIGH','CRITICAL'].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">POINTS</label>
              <input name="pointsValue" type="number" value={form.pointsValue} onChange={handleChange} className="input" min={1} max={100} />
            </div>
          </div>

          {/* Resources */}
          <div>
            <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">ATTACH RESOURCES</label>
            <div className="flex gap-2 mb-2">
              <input value={resForm.title} onChange={e => setResForm(p => ({...p, title: e.target.value}))}
                placeholder="Resource title" className="input flex-1" />
              <input value={resForm.url} onChange={e => setResForm(p => ({...p, url: e.target.value}))}
                placeholder="https://..." className="input flex-1" />
              <select value={resForm.type} onChange={e => setResForm(p => ({...p, type: e.target.value}))} className="input w-24">
                {['DOCS','VIDEO','GITHUB','ARTICLE','OTHER'].map(t => <option key={t}>{t}</option>)}
              </select>
              <button type="button" onClick={addResource} className="btn-cyan px-3 py-2 text-xs">+</button>
            </div>
            {form.resources.map((r, i) => (
              <div key={i} className="flex items-center gap-2 bg-surface rounded px-2 py-1 mb-1">
                <span className="text-cyan font-mono text-[10px] flex-1 truncate">{r.type}: {r.title}</span>
                <button type="button" onClick={() => removeResource(i)} className="text-rose text-xs">✕</button>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center">CANCEL</button>
            <button type="submit" disabled={loading} className="btn-cyan flex-1 justify-center">
              {loading ? 'CREATING...' : 'CREATE TASK'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function TasksPage() {
  const { user, isCEO, isLocked, refreshUser } = useAuth()
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState({ status: '', phase: '', priority: '' })

  const fetchTasks = async () => {
    try {
      const params = new URLSearchParams()
      if (filter.status) params.set('status', filter.status)
      if (filter.phase) params.set('phase', filter.phase)
      if (filter.priority) params.set('priority', filter.priority)
      const { data } = await api.get(`/tasks?${params}`)
      setTasks(data.tasks)
    } catch { toast.error('Failed to load tasks') }
    finally { setLoading(false) }
  }

  const fetchUsers = async () => {
    if (!isCEO) return
    try {
      const { data } = await api.get('/users')
      setUsers(data.users)
    } catch {}
  }

  useEffect(() => { fetchTasks(); fetchUsers() }, [filter])

  const completeTask = async (taskId) => {
    if (isLocked) return toast.error('Account locked')
    setCompleting(taskId)
    try {
      const { data } = await api.post(`/tasks/${taskId}/complete`)
      toast.success(`+${data.pointsEarned} pts — ${data.isOnTime ? '✓ ON TIME' : '⚠ LATE'}`)
      fetchTasks()
      refreshUser()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error')
    } finally { setCompleting(null) }
  }

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return
    try {
      await api.delete(`/tasks/${taskId}`)
      toast.success('Task deleted')
      fetchTasks()
    } catch { toast.error('Failed to delete') }
  }

  return (
    <Layout
      title={isCEO ? 'ALL TASKS' : 'MY TASKS'}
      subtitle={`${tasks.length} total tasks`}
    >
      {/* Filters + create */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={filter.status}
          onChange={e => setFilter(p => ({...p, status: e.target.value}))}
          className="input w-36"
        >
          <option value="">All Status</option>
          {['PENDING','IN_PROGRESS','COMPLETED','MISSED'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filter.priority}
          onChange={e => setFilter(p => ({...p, priority: e.target.value}))}
          className="input w-36"
        >
          <option value="">All Priority</option>
          {['LOW','MEDIUM','HIGH','CRITICAL'].map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select
          value={filter.phase}
          onChange={e => setFilter(p => ({...p, phase: e.target.value}))}
          className="input w-36"
        >
          <option value="">All Phases</option>
          {['WEEK_1','WEEK_2','WEEK_3','WEEK_4','PHASE_1','PHASE_2','PHASE_3','PHASE_4'].map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <div className="ml-auto">
          {isCEO && (
            <button onClick={() => setShowCreate(true)} className="btn-cyan">
              + CREATE TASK
            </button>
          )}
        </div>
      </div>

      {/* Task list */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-6 h-6 border border-cyan/30 border-t-cyan rounded-full animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="panel p-16 text-center">
          <div className="text-dim font-mono text-4xl mb-4">◈</div>
          <div className="text-ghost font-mono text-sm">NO TASKS FOUND</div>
          <div className="text-dim font-mono text-xs mt-1">
            {isCEO ? 'Create a task to get started.' : 'No tasks assigned yet.'}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map(task => {
            const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.PENDING
            const now = new Date()
            const isOverdue = now > new Date(task.deadline) && task.status !== 'COMPLETED'
            const effectiveStatus = isOverdue && task.status !== 'MISSED' ? 'MISSED' : task.status

            return (
              <div
                key={task._id}
                className={`
                  panel-hover p-4 transition-all duration-200
                  ${task.priority === 'CRITICAL' ? 'border-l-2 border-l-rose' : ''}
                  ${task.priority === 'HIGH' ? 'border-l-2 border-l-amber' : ''}
                `}
              >
                <div className="flex items-start gap-4">
                  {/* Status dot */}
                  <div className="pt-1 flex-shrink-0">
                    <div className={`w-2 h-2 rounded-full ${sc.dot} ${effectiveStatus === 'IN_PROGRESS' ? 'animate-pulse' : ''}`} />
                  </div>

                  {/* Main content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={sc.cls}>{sc.label}</span>
                      <span className={`font-mono text-[10px] font-semibold ${PRIORITY_CONFIG[task.priority]}`}>
                        {task.priority}
                      </span>
                      <span className="badge-ghost text-[10px]">{task.phase}</span>
                      {isCEO && task.assignedTo && (
                        <span className="badge-ghost text-[10px]">{task.assignedTo.name}</span>
                      )}
                    </div>

                    <h3 className="text-white font-mono text-sm font-semibold mb-1">{task.title}</h3>
                    <p className="text-ghost text-xs leading-relaxed line-clamp-2">{task.description}</p>

                    {/* Resources */}
                    {task.resources?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {task.resources.map((r, i) => (
                          <a key={i} href={r.url} target="_blank" rel="noreferrer"
                            className="text-[10px] font-mono text-cyan/70 hover:text-cyan border border-cyan/15 hover:border-cyan/30 rounded px-1.5 py-0.5 transition-colors">
                            ↗ {r.type}: {r.title}
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Points earned */}
                    {task.status === 'COMPLETED' && task.pointsEarned > 0 && (
                      <div className="mt-2 text-[10px] font-mono text-emerald">
                        ✓ +{task.pointsEarned} pts earned {task.isOnTime ? '(on time)' : '(late)'}
                      </div>
                    )}
                  </div>

                  {/* Right side: deadline + actions */}
                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <CountdownTimer deadline={task.deadline} compact />
                    <div className="text-dim font-mono text-[10px]">
                      {format(new Date(task.deadline), 'MMM d, HH:mm')}
                    </div>
                    <div className="flex gap-2">
                      {task.status !== 'COMPLETED' && task.status !== 'MISSED' && !isLocked && (
                        <button
                          onClick={() => completeTask(task._id)}
                          disabled={completing === task._id}
                          className="btn-cyan text-[10px] py-1 px-2"
                        >
                          {completing === task._id ? '...' : '✓ DONE'}
                        </button>
                      )}
                      {isCEO && (
                        <button
                          onClick={() => deleteTask(task._id)}
                          className="btn-danger text-[10px] py-1 px-2"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {showCreate && (
        <CreateTaskModal
          users={users}
          onClose={() => setShowCreate(false)}
          onCreated={fetchTasks}
        />
      )}
    </Layout>
  )
}
