import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '', privateKey: '' })
  const [loading, setLoading] = useState(false)
  const [showKey, setShowKey] = useState(false)

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password || !form.privateKey) {
      return toast.error('All 3 fields required')
    }
    setLoading(true)
    try {
      const data = await login(form.email, form.password, form.privateKey)
      toast.success(`ACCESS GRANTED — ${data.user.name}`)
      navigate(data.user.role === 'CEO' ? '/ceo' : '/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4 bg-grid" style={{ backgroundSize: '40px 40px' }}>
      {/* Ambient glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-cyan/5 blur-3xl pointer-events-none" />

      <div className="w-full max-w-sm relative">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-lg border border-cyan/40 bg-cyan/10 mb-4">
            <span className="text-cyan text-2xl font-mono font-bold">X</span>
          </div>
          <h1 className="text-white font-mono text-xl font-bold tracking-[0.2em]">CODE X OS</h1>
          <p className="text-dim font-mono text-xs tracking-widest mt-1">SECURE ACCESS TERMINAL</p>
        </div>

        {/* Form */}
        <div className="panel p-6">
          <div className="flex items-center gap-2 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse" />
            <span className="text-ghost font-mono text-xs tracking-wider">AUTHENTICATION REQUIRED</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1.5">EMAIL</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="operator@codexos.dev"
                className="input"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1.5">PASSWORD</label>
              <input
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="input"
              />
            </div>

            <div>
              <label className="block text-dim font-mono text-[10px] tracking-widest mb-1.5">
                PRIVATE ACCESS KEY
              </label>
              <div className="relative">
                <input
                  name="privateKey"
                  type={showKey ? 'text' : 'password'}
                  value={form.privateKey}
                  onChange={handleChange}
                  placeholder="CXOS-XXXX-XXXX-XXXX"
                  className="input pr-10 tracking-widest"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-dim hover:text-ghost"
                >
                  <span className="font-mono text-xs">{showKey ? '◉' : '○'}</span>
                </button>
              </div>
              <p className="text-dim font-mono text-[10px] mt-1 tracking-wider">
                Generated at registration. Cannot be recovered.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`
                w-full btn-cyan justify-center py-2.5 mt-2 text-sm
                ${loading ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 border border-cyan/50 border-t-cyan rounded-full animate-spin" />
                  AUTHENTICATING...
                </span>
              ) : (
                'AUTHENTICATE →'
              )}
            </button>
          </form>
        </div>

        {/* Demo credentials hint */}
        <div className="mt-4 panel p-3">
          <p className="text-dim font-mono text-[10px] tracking-wider text-center mb-2">DEMO — run seed.js for credentials</p>
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
            <div className="text-ghost">ceo@codexos.dev</div>
            <div className="text-ghost">ai@codexos.dev</div>
            <div className="text-ghost">backend@codexos.dev</div>
            <div className="text-ghost">data@codexos.dev</div>
          </div>
        </div>

        <p className="text-center text-dim font-mono text-xs mt-4">
          No account?{' '}
          <Link to="/register" className="text-cyan hover:underline">REQUEST ACCESS</Link>
        </p>
      </div>
    </div>
  )
}
