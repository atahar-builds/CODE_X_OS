# CODE X OS

> Production-ready PWA execution system for AI startup teams.

## Stack
- **Frontend**: React 18 + Vite + Tailwind CSS + PWA
- **Backend**: Node.js + Express + MongoDB
- **Auth**: JWT + Private Key (CXOS-XXXX-XXXX-XXXX)

## Quick Start

```bash
# 1. Backend
cd backend && cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install && npm run dev

# 2. Seed database (separate terminal)
node utils/seed.js
# → Copy ALL private keys from output

# 3. Frontend
cd ../frontend && cp .env.example .env
npm install && npm run dev

# 4. Open http://localhost:5173
```

## Features
- Role-based isolation (CEO, AI Engineer, Backend, Frontend, Data)
- Private key authentication
- Real-time countdown timers
- Automatic discipline engine (miss deadlines → get locked)
- Leaderboard with streak tracking
- Mission mode
- Full PWA (installable on mobile)
- CEO multi-panel dashboard

## Deployment
- **Frontend**: Vercel
- **Backend**: Render
- See `SETUP_GUIDE.html` for complete deployment walkthrough.
