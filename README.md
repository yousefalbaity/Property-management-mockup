# Albaity Family Property Management

A full-stack property and facility management system built with Next.js 14, Prisma, and Tailwind CSS.

## Features

- **Admin Dashboard** — KPI overview, charts, AI insights, quick actions
- **Properties & Units** — Multi-property management with unit-level tracking
- **Tenants** — Full tenant profiles, contract management, occupant tracking
- **Payments** — Rent tracking, overdue detection, Excel reports
- **Maintenance** — Reactive and preventive maintenance with work orders
- **Stakeholders** — Ownership shares and profit distribution with PDF receipts
- **Tenant Portal** — Self-service portal for tenants to view payments and submit requests
- **AI Assistant** — Rule-based Q&A engine (OpenAI/Claude integration ready)
- **Audit Logs** — Full activity log for all admin actions
- **File Management** — Structured document storage per entity
- **Backups** — Manual database backups with retention management
- **RBAC** — Admin, Staff, and Tenant roles with route-level enforcement

## Tech Stack

- **Framework:** Next.js 14 App Router (TypeScript)
- **Database:** SQLite via Prisma ORM (production: swap to PostgreSQL)
- **Auth:** NextAuth.js v5 (JWT sessions, Credentials provider)
- **UI:** Tailwind CSS + Radix UI + Lucide icons
- **Charts:** Recharts
- **Reports:** ExcelJS (Excel) + jsPDF (PDF)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env as needed — defaults work for local development
```

### 3. Initialize database

```bash
npm run db:push    # Create SQLite schema
npm run db:seed    # Load demo data
```

### 4. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Demo Credentials

| Role   | Username     | Password    |
|--------|-------------|-------------|
| Admin  | `admin`     | `Admin123!` |
| Staff  | `staff`     | `Staff123!` |
| Tenant | `1111111111`| `Tenant123!`|

## Project Structure

```
src/
├── app/
│   ├── (admin)/          # Admin & staff pages
│   ├── (auth)/           # Login page
│   ├── (tenant)/         # Tenant portal
│   ├── api/              # REST API routes
│   └── change-password/
├── components/
│   ├── ui/               # Base UI components (Button, Badge, etc.)
│   ├── layout/           # Sidebar, Header, DashboardLayout
│   ├── shared/           # DataTable, FileUpload, ConfirmDialog
│   ├── dashboard/        # Dashboard-specific widgets
│   ├── maintenance/      # Maintenance module components
│   ├── payments/         # Payment components
│   ├── properties/       # Property components
│   ├── stakeholders/     # Stakeholder & distribution components
│   ├── tenants/          # Tenant components
│   └── tenant-portal/    # Tenant-facing portal components
├── lib/
│   ├── auth.ts           # NextAuth configuration
│   ├── prisma.ts         # Prisma client singleton
│   ├── file-storage.ts   # Structured file upload handling
│   ├── services/         # Email, SMS, AI, PDF, Excel, Backup services
│   ├── utils/            # Formatters, crypto helpers, API utilities
│   └── validations/      # Zod schemas
├── middleware.ts          # RBAC route protection
└── types/                # Shared TypeScript types
prisma/
├── schema.prisma          # Database schema (20 models)
└── seed.ts                # Demo data seed
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | SQLite file path | `file:./dev.db` |
| `AUTH_SECRET` | NextAuth secret | — |
| `NEXTAUTH_URL` | App base URL | `http://localhost:3000` |
| `UPLOAD_DIR` | File upload directory | `./public/uploads` |
| `EMAIL_PROVIDER` | `console`, `sendgrid`, `resend` | `console` |
| `SMS_PROVIDER` | `console`, `twilio`, `unifonic` | `console` |
| `AI_PROVIDER` | `rule-based`, `openai`, `anthropic` | `rule-based` |
| `BACKUP_DIR` | Backup storage path | `./backups` |

## Available Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run db:push      # Apply schema to database
npm run db:seed      # Seed with demo data
npm run db:studio    # Open Prisma Studio
npm run db:reset     # Reset database and reseed
```

## Upgrade to Production

1. Switch `DATABASE_URL` to PostgreSQL and remove SQLite-specific workarounds
2. Run `npx prisma migrate dev` to create a proper migration history
3. Set `EMAIL_PROVIDER=sendgrid` (or `resend`) and configure API keys
4. Set `SMS_PROVIDER=twilio` (or `unifonic`) and configure credentials
5. Set `AI_PROVIDER=anthropic` with `ANTHROPIC_API_KEY` for real AI responses
6. Configure `UPLOAD_DIR` to an S3 bucket or similar persistent storage
7. Set a strong random `AUTH_SECRET` (run `openssl rand -base64 32`)
