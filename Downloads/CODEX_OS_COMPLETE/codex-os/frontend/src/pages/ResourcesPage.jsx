import React, { useEffect, useState } from 'react'
import Layout from '../components/shared/Layout'
import { useAuth } from '../contexts/AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'

const TYPE_ICON = { DOCS: '📄', VIDEO: '▶', GITHUB: '⬡', ARTICLE: '◎', TOOL: '⚙', OTHER: '◈' }
const TYPE_COLOR = { DOCS: 'text-cyan', VIDEO: 'text-rose', GITHUB: 'text-violet', ARTICLE: 'text-emerald', TOOL: 'text-amber', OTHER: 'text-ghost' }

const STAGES = ['ALL', 'FOUNDATION', 'WEEK_1', 'WEEK_2', 'WEEK_3', 'WEEK_4', 'PHASE_1', 'PHASE_2', 'PHASE_3', 'PHASE_4', 'ADVANCED']
const CATEGORIES = ['ALL', 'PYTHON', 'PYTORCH', 'TRANSFORMERS', 'FINE_TUNING', 'DATA', 'DEPLOYMENT', 'INFRASTRUCTURE', 'EVALUATION', 'GENERAL']

function AddResourceModal({ onClose, onAdded }) {
  const [form, setForm] = useState({
    title: '', url: '', description: '', type: 'DOCS',
    targetRoles: ['ALL'], stage: 'FOUNDATION', category: 'GENERAL',
    difficulty: 'BEGINNER', estimatedTime: ''
  })
  const [loading, setLoading] = useState(false)

  const ROLES = ['ALL', 'AI_ENGINEER', 'BACKEND_ENGINEER', 'FRONTEND_ENGINEER', 'DATA_ENGINEER', 'CEO']

  const toggleRole = (role) => {
    setForm(p => {
      const roles = p.targetRoles.includes(role)
        ? p.targetRoles.filter(r => r !== role)
        : [...p.targetRoles, role]
      return { ...p, targetRoles: roles }
    })
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title || !form.url) return toast.error('Title and URL required')
    setLoading(true)
    try {
      await api.post('/resources', form)
      toast.success('Resource added')
      onAdded()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add resource')
    } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(10,10,15,0.85)' }}>
      <div className="panel w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <span className="text-white font-mono text-sm font-semibold">ADD RESOURCE</span>
          <button onClick={onClose} className="text-dim hover:text-white font-mono text-lg">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <div>
            <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">TITLE</label>
            <input value={form.title} onChange={e => setForm(p => ({...p, title: e.target.value}))} placeholder="Resource title" className="input" />
          </div>
          <div>
            <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">URL</label>
            <input value={form.url} onChange={e => setForm(p => ({...p, url: e.target.value}))} placeholder="https://..." className="input" />
          </div>
          <div>
            <label className="block text-dim font-mono text-[10px] tracking-widests mb-1">DESCRIPTION</label>
            <textarea value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))}
              placeholder="Brief description..." rows={2} className="input resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">TYPE</label>
              <select value={form.type} onChange={e => setForm(p => ({...p, type: e.target.value}))} className="input">
                {['DOCS','VIDEO','GITHUB','ARTICLE','TOOL','OTHER'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">DIFFICULTY</label>
              <select value={form.difficulty} onChange={e => setForm(p => ({...p, difficulty: e.target.value}))} className="input">
                {['BEGINNER','INTERMEDIATE','ADVANCED'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">STAGE</label>
              <select value={form.stage} onChange={e => setForm(p => ({...p, stage: e.target.value}))} className="input">
                {STAGES.filter(s => s !== 'ALL').map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">EST. TIME</label>
              <input value={form.estimatedTime} onChange={e => setForm(p => ({...p, estimatedTime: e.target.value}))}
                placeholder="e.g. 2 hours" className="input" />
            </div>
          </div>
          <div>
            <label className="block text-dim font-mono text-[10px] tracking-widest mb-1">TARGET ROLES</label>
            <div className="flex flex-wrap gap-2">
              {ROLES.map(role => (
                <button
                  type="button" key={role}
                  onClick={() => toggleRole(role)}
                  className={`text-[10px] font-mono px-2 py-1 rounded border transition-colors ${
                    form.targetRoles.includes(role)
                      ? 'border-cyan/40 text-cyan bg-cyan/10'
                      : 'border-border text-dim bg-transparent'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center">CANCEL</button>
            <button type="submit" disabled={loading} className="btn-cyan flex-1 justify-center">
              {loading ? 'ADDING...' : 'ADD RESOURCE'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function ResourcesPage() {
  const { isCEO, isLocked } = useAuth()
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [stageFilter, setStageFilter] = useState('ALL')
  const [catFilter, setCatFilter] = useState('ALL')
  const [search, setSearch] = useState('')

  const fetchResources = async () => {
    try {
      const params = new URLSearchParams()
      if (stageFilter !== 'ALL') params.set('stage', stageFilter)
      if (catFilter !== 'ALL') params.set('category', catFilter)
      const { data } = await api.get(`/resources?${params}`)
      setResources(data.resources)
    } catch { toast.error('Failed to load resources') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchResources() }, [stageFilter, catFilter])

  const handleDelete = async (id) => {
    if (!confirm('Remove this resource?')) return
    try {
      await api.delete(`/resources/${id}`)
      toast.success('Resource removed')
      fetchResources()
    } catch { toast.error('Failed to remove') }
  }

  const handleView = (id) => {
    api.post(`/resources/${id}/view`).catch(() => {})
  }

  const filtered = resources.filter(r =>
    !search || r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.description?.toLowerCase().includes(search.toLowerCase())
  )

  // Group by stage
  const grouped = filtered.reduce((acc, r) => {
    const key = r.stage || 'GENERAL'
    if (!acc[key]) acc[key] = []
    acc[key].push(r)
    return acc
  }, {})

  return (
    <Layout title="RESOURCES" subtitle={`${resources.length} learning assets`}>
      {isLocked && (
        <div className="mb-4 p-3 rounded border border-rose/40 bg-rose/5 text-rose font-mono text-xs">
          🔒 Account locked — resource access restricted
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search resources..."
          className="input w-48"
        />
        <select value={stageFilter} onChange={e => setStageFilter(e.target.value)} className="input w-36">
          {STAGES.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="input w-40">
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        {isCEO && (
          <button onClick={() => setShowAdd(true)} className="btn-cyan ml-auto">+ ADD RESOURCE</button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-6 h-6 border border-cyan/30 border-t-cyan rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="panel p-16 text-center">
          <div className="text-dim font-mono text-4xl mb-4">◉</div>
          <div className="text-ghost font-mono text-sm">NO RESOURCES FOUND</div>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([stage, items]) => (
            <div key={stage}>
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-dim font-mono text-[10px] tracking-widest px-2">{stage}</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {items.map(r => (
                  <div key={r._id} className="panel-hover p-4 group">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`text-base ${TYPE_COLOR[r.type]}`}>{TYPE_ICON[r.type]}</span>
                        <span className={`font-mono text-[10px] ${TYPE_COLOR[r.type]}`}>{r.type}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {r.difficulty && (
                          <span className={`badge text-[9px] ${
                            r.difficulty === 'BEGINNER' ? 'badge-green' :
                            r.difficulty === 'INTERMEDIATE' ? 'badge-yellow' : 'badge-red'
                          }`}>{r.difficulty}</span>
                        )}
                        {isCEO && (
                          <button onClick={() => handleDelete(r._id)}
                            className="opacity-0 group-hover:opacity-100 text-rose text-xs hover:text-rose transition-opacity ml-1">
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="text-white font-mono text-xs font-semibold mb-1 leading-tight">{r.title}</h3>

                    {r.description && (
                      <p className="text-ghost text-[11px] leading-relaxed mb-2 line-clamp-2">{r.description}</p>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-dim">
                        {r.estimatedTime && <span>⏱ {r.estimatedTime}</span>}
                        {r.viewCount > 0 && <span>◎ {r.viewCount} views</span>}
                      </div>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => handleView(r._id)}
                        className="btn-cyan text-[10px] px-2 py-1 opacity-80 hover:opacity-100"
                      >
                        OPEN ↗
                      </a>
                    </div>

                    {r.targetRoles && r.targetRoles[0] !== 'ALL' && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {r.targetRoles.map(role => (
                          <span key={role} className="text-[9px] font-mono text-dim border border-border rounded px-1">
                            {role.replace('_ENGINEER', '')}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddResourceModal onClose={() => setShowAdd(false)} onAdded={fetchResources} />
      )}
    </Layout>
  )
}
