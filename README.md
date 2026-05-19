# AI-Powered Patient Triage and Telehealth Platform

## Overview

Integrated healthcare technology platform that uses artificial intelligence to support early clinical assessment (triage), remote consultation, and care coordination—with safety, transparency, and human oversight.

**This MVP is decision support only.** It does not diagnose conditions or replace emergency services.

## Features

- **Patient intake** — Guided questionnaire with red-flag screening and optional vitals
- **AI-assisted triage** — OpenAI summaries when `OPENAI_API_KEY` is set; rules-based mock engine otherwise
- **Clinician queue** — Review intakes, update status, view structured summaries
- **Telehealth** — Jitsi Meet video rooms per encounter
- **Audit logs** — Key actions recorded for accountability

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- PostgreSQL + Prisma ORM
- Auth.js (credentials, JWT sessions)
- Jitsi Meet (configurable base URL)

## Run locally

### Prerequisites

- Node.js 20+
- Docker (for PostgreSQL) or an existing Postgres instance

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Postgres connection string (default matches Docker Compose) |
| `AUTH_SECRET` | Random secret (`openssl rand -base64 32`) |
| `AUTH_URL` | App URL, e.g. `http://localhost:3000` |
| `OPENAI_API_KEY` | Optional — enables OpenAI triage; omit for mock engine |
| `JITSI_BASE_URL` | Default `https://meet.jit.si` |

### 3. Start database

```bash
docker compose up -d
```

### 4. Migrate and seed

```bash
npx prisma migrate dev
npm run db:seed
```

### 5. Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Patient | `patient@demo.local` | `demo1234` |
| Clinician | `clinician@demo.local` | `demo1234 |

## Typical workflow

1. **Patient** — Sign in → Start new intake → Complete form → Submit → View care guidance
2. **Clinician** — Sign in → Triage queue → Review intake → Start video visit
3. **Both** — Join the same Jitsi room from the visit page

## Project structure

```
prisma/           Schema, migrations, seed
src/app/          Routes (patient, clinician, visit, auth)
src/lib/triage/   OpenAI + mock triage engines
src/components/   UI and forms
docker-compose.yml
```

## Goals (product vision)

- Support appropriate care routing with clear limits on automation
- Enable high-quality telehealth with clinician oversight
- Improve access without replacing licensed medical judgment

## Out of scope (this MVP)

- EHR/FHIR integration, SMS, calendar, HIPAA-certified hosting
- Production-grade encryption and BAA workflows

## License

Demo / educational use.
