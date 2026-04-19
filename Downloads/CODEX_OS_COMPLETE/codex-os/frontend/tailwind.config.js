/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Core dark background palette
        void: '#0a0a0f',
        deep: '#0d0d14',
        surface: '#111119',
        panel: '#15151f',
        border: '#1e1e2e',
        muted: '#2a2a3e',
        // Accent colors
        cyan: {
          DEFAULT: '#00d4ff',
          dim: '#00a8cc',
          glow: 'rgba(0,212,255,0.15)',
        },
        violet: {
          DEFAULT: '#7c3aed',
          dim: '#6d28d9',
          glow: 'rgba(124,58,237,0.15)',
        },
        emerald: {
          DEFAULT: '#10b981',
          dim: '#059669',
          glow: 'rgba(16,185,129,0.15)',
        },
        amber: {
          DEFAULT: '#f59e0b',
          dim: '#d97706',
          glow: 'rgba(245,158,11,0.15)',
        },
        rose: {
          DEFAULT: '#f43f5e',
          dim: '#e11d48',
          glow: 'rgba(244,63,94,0.15)',
        },
        // Text
        ghost: '#8888aa',
        dim: '#555577',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 4s linear infinite',
        'flicker': 'flicker 0.15s infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.4s ease-out',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' }
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0,212,255,0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(0,212,255,0.6)' }
        },
        slideIn: {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' }
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 }
        }
      },
      backgroundImage: {
        'grid-pattern': `linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)`,
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
}
