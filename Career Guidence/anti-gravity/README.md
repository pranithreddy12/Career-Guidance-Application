# ANTI GRAVITY 🚀
### *Lift your future. Defy limits.*

An AI-powered career guidance platform for Indian students aged 14–22. Built with React + Express + GPT-4o.

---

## Quick Start (Development)

### Prerequisites
- Node.js 20+
- PostgreSQL 15
- Redis 7

### 1. Clone & setup environment
```bash
cd "d:\Career Guidence\anti-gravity"
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY and database credentials
```

### 2. Start the backend
```bash
cd server
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

### 3. Start the frontend
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

---

## Docker (Full Stack)
```bash
cp .env.example .env
# Fill in secrets in .env
docker-compose up --build
```

---

## Environment Variables
Copy `.env.example` to `.env` and fill in:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_ACCESS_SECRET` | Secret for access tokens (min 10 chars) |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (min 10 chars) |
| `OPENAI_API_KEY` | Your OpenAI API key (GPT-4o) |
| `AWS_ACCESS_KEY_ID` | AWS S3 (optional, falls back to local) |
| `SENDGRID_API_KEY` | Email (optional, logs to console if absent) |

---

## Tech Stack

**Frontend:** React 18, TypeScript, Vite, TailwindCSS, Framer Motion, Recharts, Zustand, TanStack Query

**Backend:** Node.js, Express, TypeScript, Prisma + PostgreSQL, Redis + BullMQ, OpenAI GPT-4o, Tesseract.js OCR, Puppeteer PDF

---

## Feature Highlights
- 🧠 **AI Career Engine** — GPT-4o suggests 6 careers based on full student profile
- 🗺️ **90-Day Roadmap** — Auto-generated week-by-week plan per career goal
- 📊 **Skill Gap Analysis** — Visual current vs required skill comparison
- 📅 **30-Day Micro Plan** — Daily task calendar with checkboxes
- 📚 **Smart Courses** — 50+ curated courses matched to missing skills
- 👥 **Peer Stories** — 20+ real student journeys
- 📄 **PDF Export** — Full Puppeteer-rendered career report
- 🔏 **JWT Auth** — Access + refresh token rotation

---

## API Endpoints Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/student/dashboard` | All dashboard data |
| POST | `/api/career/suggest` | Generate AI career suggestions |
| GET | `/api/career/skill-gap/:id` | Skill gap for a career |
| POST | `/api/roadmap/generate` | Generate 90-day roadmap |
| GET | `/api/courses/recommend` | Course recommendations |
| POST | `/api/upload/marksheet` | Upload & OCR marksheet |
| GET | `/api/export/pdf` | Download PDF report |
