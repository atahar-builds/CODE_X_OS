import React from 'react'
import Sidebar from './Sidebar'
import { useAuth } from '../../contexts/AuthContext'

export default function Layout({ children, title, subtitle }) {
  const { user } = useAuth()

  return (
    <div className="flex h-screen overflow-hidden bg-void">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-grid" style={{ backgroundSize: '40px 40px' }}>
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 bg-void/90 backdrop-blur-sm border-b border-border">
          <div>
            <h1 className="text-white font-mono text-sm font-semibold tracking-wider">{title}</h1>
            {subtitle && <p className="text-dim font-mono text-[10px] tracking-wider mt-0.5">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-dim">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse" />
              SYSTEM ONLINE
            </div>
            <div className="text-[10px] font-mono text-dim">
              {new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
            </div>
          </div>
        </div>
        {/* Page content */}
        <div className="p-6 animate-slide-in">
          {children}
        </div>
      </main>
    </div>
  )
}
