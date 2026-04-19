import React from 'react'

export default function LoadingScreen({ message = 'INITIALIZING...' }) {
  return (
    <div className="min-h-screen bg-void flex items-center justify-center bg-grid bg-grid-size">
      <div className="text-center">
        <div className="mb-6 relative w-16 h-16 mx-auto">
          <div className="absolute inset-0 rounded-full border-2 border-cyan/20 animate-spin"
            style={{ borderTopColor: '#00d4ff', animationDuration: '1s' }} />
          <div className="absolute inset-2 rounded-full border border-violet/30 animate-spin"
            style={{ borderBottomColor: '#7c3aed', animationDuration: '1.5s', animationDirection: 'reverse' }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-cyan text-xl font-mono font-bold">X</span>
          </div>
        </div>
        <p className="text-cyan font-mono text-sm tracking-[0.3em] text-glow-cyan">{message}</p>
        <p className="text-dim font-mono text-xs mt-2 tracking-widest">CODE X OS v1.0</p>
      </div>
    </div>
  )
}
