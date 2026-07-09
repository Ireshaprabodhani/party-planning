# PartyPlan — Plan Smart, Celebrate Beautifully

A full-stack party planning web application supporting birthdays, weddings, engagements, gender reveals, baby showers, graduations, and custom events.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL (raw `pg`, no ORM) |
| UI | Tailwind CSS + shadcn/ui |
| Animations | Framer Motion + canvas-confetti |
| State | Zustand + TanStack React Query |
| Auth | JWT (access + refresh tokens) |
| Drag & Drop | @dnd-kit |
| Charts | Recharts |
| Email | Nodemailer |

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm 9+

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

**Backend** — copy and fill in `backend/.env`:

```bash
cp .env.example backend/.env
```

Required variables:

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/party_planning
JWT_SECRET=your-super-secret-key
JWT_REFRESH_SECRET=your-refresh-secret-key
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Email (use https://ethereal.email for dev testing)
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your-ethereal-user
SMTP_PASS=your-ethereal-pass
EMAIL_FROM=noreply@partyplan.app
```

**Frontend** — `frontend/.env.local` is already configured for local dev:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Create the database

```bash
createdb party_planning
```

### 4. Run database migrations

```bash
cd backend
npx ts-node db/migrate.ts
```

This runs all 8 migration files in order (users → parties → guests → vendors → budget → timeline → seating → refresh tokens).

### 5. Start development servers

Run both frontend and backend simultaneously from the root:

```bash
npm run dev
```

Or start them individually:

```bash
# Terminal 1 — Backend (port 4000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Features

| Feature | Route |
|---|---|
| Landing Page | `/` |
| Sign Up / Log In | `/signup`, `/login` |
| Dashboard | `/dashboard` |
| Create Party Wizard | `/parties/new` |
| Party Overview | `/parties/[id]` |
| Guest Management + RSVP | `/parties/[id]/guests` |
| Budget Tracker | `/parties/[id]/budget` |
| Timeline & Checklist | `/parties/[id]/timeline` |
| Vendor Manager | `/parties/[id]/vendors` |
| Seating Chart | `/parties/[id]/seating` |
| Party Settings | `/parties/[id]/settings` |
| Public RSVP Page | `/invite/[token]` |

## API Endpoints

```
POST   /api/auth/signup
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
GET    /api/auth/me
PATCH  /api/auth/me

GET|POST              /api/parties
GET|PATCH|DELETE      /api/parties/:id
GET|POST              /api/parties/:id/guests
PATCH|DELETE          /api/parties/:id/guests/:guestId
POST                  /api/parties/:id/guests/invite-all
GET|POST              /api/parties/:id/budget
PATCH|DELETE          /api/parties/:id/budget/:itemId
GET|POST              /api/parties/:id/timeline
PATCH|DELETE          /api/parties/:id/timeline/:taskId
POST                  /api/parties/:id/timeline/generate
GET|POST              /api/parties/:id/vendors
PATCH|DELETE          /api/parties/:id/vendors/:vendorId
GET|POST              /api/parties/:id/seating/tables
POST                  /api/parties/:id/seating/save

GET    /api/invite/:token        (public)
POST   /api/invite/:token/rsvp   (public)
```

## Production Build

```bash
# Build frontend
cd frontend && npm run build

# Build backend
cd backend && npm run build
```

## Deployment

- **Frontend**: Deploy `frontend/` to [Vercel](https://vercel.com) — set `NEXT_PUBLIC_API_URL` to your backend URL
- **Backend + Database**: Deploy to [Railway](https://railway.app) or [Render](https://render.com)
  - Set all environment variables
  - Run migrations: `npx ts-node db/migrate.ts`
