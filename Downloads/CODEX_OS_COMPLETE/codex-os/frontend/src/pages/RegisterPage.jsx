import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

const ROLES = [
  { value: 'AI_ENGINEER', label: 'AI Engineer', color: 'text-cyan' },
  { value: 'BACKEND_ENGINEER', label: 'Backend Engineer', color: 'text-violet' },
  { value: 'FRONTEND_ENGINEER', label: 'Frontend Engineer', color: 'text-emerald' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer', color: 'text-rose' },
  { value: 'CEO', label: 'CEO', color: 'text-amber' },
]

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' })
  const [loading, setLoading] = useState(false)
  const [generatedKey, setGeneratedKey] = useState(null)
  const [keyCopied, setKeyCopied] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password || !form.role) {
      return toast.error('All fields required')
    }
    if (form.password.length < 8) return toast.error('Password min 8 characters')

    setLoading(true)
    try {
      const data = await register(form.name, form.email, form.password, form.role)
      if (data.privateKey) {
        setGeneratedKey(data.privateKey)
      } else {
        toast.success('Account created')
        navigate('/dashboard')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const copyKey = () => {
    navigator.clipboard.writeText(generatedKey)
    setKeyCopied(true)
    toast.success('Key copied to clipboard')
    setTimeout(() => setKeyCopied(false), 2000)
  }

  const handleProceed = () => {
    if (!confirmed) return toast.error('Confirm you have saved the key')
    navigate(form.role === 'CEO' ? '/ceo' : '/dashboard')
  }

  // Show private key reveal screen
  if (generatedKey) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="panel p-6 border-amber/30">
            {/* Warning header */}
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
              <div className="w-10 h-10 rounded bg-amber/10 border border-amber/30 flex items-center justify-center">
                <span className="text-amber text-lg">⚠</span>
              </div>
              <div>
                <div className="text-amber font-mono text-sm font-semibold">PRIVATE KEY GENERATED</div>
                <div className="text-dim font-mono text-[10px] tracking-wider">SAVE THIS NOW — IT WILL NOT BE SHOWN AGAIN</div>
              </div>
            </div>

            {/* Key display */}
            <div className="bg-surface border border-amber/20 rounded p-4 mb-4">
              <div className="text-dim font-mono text-[10px] mb-2 tracking-widest">YOUR PRIVATE ACCESS KEY</div>
              <div className="text-amber font-mono text-xl tracking-[0.2em] text-center py-2">
                {generatedKey}
              </div>
            </div>

            <button onClick={copyKey} className={`w-full btn mb-4 justify-center ${keyCopied ? 'border-emerald/40 text-emerald bg-emerald/10' : 'btn-ghost'}`}>
              {keyCopied ? '✓ COPIED' : '⎘ COPY KEY'}
            </button>

            <div className="bg-rose/5 border border-rose/20 rounded p-3 mb-4">
              <p className="text-ghost font-mono text-xs leading-relaxed">
                This key is required every time you log in alongside your password.
                If you lose it, <span className="text-rose">you cannot recover your account</span>.
                Store it in a password manager.
              </p>
            </div>

            <label className="flex items-start gap-2 cursor-pointer mb-4">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 accent-cyan"
              />
              <span className="text-ghost font-mono text-xs">
                I have saved my private key in a secure location and understand it cannot be recovered.
              </span>
            </label>

            <button
              onClick={handleProceed}
              disabled={!confirmed}
              className={`w-full btn-cyan justify-center py-2.5 ${!confirmed ? 'opacity-40 cursor-not-allowed' : ''}`}
            >
              ENTER SYSTEM →
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4 bg-grid" style={{ backgroundSize: '40px 40px' }}>
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-violet/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm relative">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-lg border border-violet/40 bg-violet/10 mb-4">
            <span className="text-violet text-2xl font-mono font-bold">+</span>
          </div>
          <h1 className="text-white font-mono text-xl font-bold tracking-[0.2em]">REQUEST ACCESS</h1>
          <p className="text-dim font-mono text-xs tracking-widest mt-1">CODE X OS ENROLLMENT</p>
        </div>

        <div className="panel p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1.5">FULL NAME</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Operator name" className="input" />
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1.5">EMAIL</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="operator@codexos.dev" className="input" />
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1.5">PASSWORD</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 8 characters" className="input" />
            </div>
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1.5">ROLE</label>
              <select name="role" value={form.role} onChange={handleChange} className="input">
                <option value="">Select role...</option>
                {ROLES.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full btn-violet justify-center py-2.5 mt-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? 'PROCESSING...' : 'ENROLL →'}
            </button>
          </form>
        </div>

        <p className="text-center text-dim font-mono text-xs mt-4">
          Have access?{' '}
          <Link to="/login" className="text-cyan hover:underline">LOGIN</Link>
        </p>
      </div>
    </div>
  )
}
