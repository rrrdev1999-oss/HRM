# Hospital Management System (HMS) — SaaS

## Original Problem Statement
Multi-tenant, cloud-native Hospital Management System (SaaS) for hospitals, clinics, and healthcare networks. Phase 1 MVP scope: multi-tenant auth, patient registry (EHR/EMR), appointments, OPD consultations with SOAP notes + e-prescriptions, basic billing with payments, admin dashboard, AI clinical summaries.

## User Choices (v2 — refactor)
- **Backend:** Node.js + Next.js 15 App Router (Route Handlers + Server Actions) + TypeScript. NO Python/FastAPI/Django/Flask.
- **Database:** PostgreSQL + Drizzle ORM
- **Auth:** Auth.js v5 (NextAuth) with JWT + RBAC
- **Frontend:** React 19 + Tailwind + shadcn/ui + Framer Motion + TanStack Query + Zustand + React Hook Form + Zod
- **Design:** Hybrid Healthcare SaaS — Inter typography, emerald + soft blue palette, dark collapsible sidebar, Stripe/Linear/Vercel inspired, Framer Motion animations, WCAG accessible
- **Responsive:** Mobile-first, drawer sidebar on <1024px, responsive tables/forms/cards
- **Deploy target:** Vercel
- **Payments:** Razorpay (MOCK mode until real keys)
- **AI:** Emergent LLM Key + Gemini 3 Flash (graceful fallback when unset)

## Architecture (Feature-based)
```
/app/frontend/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # Route Handlers (all backend endpoints)
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── auth/register/route.ts
│   │   │   ├── patients/route.ts
│   │   │   ├── patients/[id]/route.ts
│   │   │   ├── appointments/route.ts + [id]/status/route.ts
│   │   │   ├── consultations/route.ts
│   │   │   ├── invoices/route.ts
│   │   │   ├── payments/create-order/route.ts + verify/route.ts
│   │   │   ├── departments/route.ts + services/route.ts
│   │   │   ├── users/route.ts
│   │   │   ├── dashboard/stats/route.ts
│   │   │   ├── audit-logs/route.ts
│   │   │   ├── ai/summarize-notes/route.ts
│   │   │   └── setup/route.ts
│   │   ├── app/                  # Protected app pages
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── patients/page.tsx + [id]/page.tsx
│   │   │   ├── appointments/page.tsx
│   │   │   ├── consultations/new/page.tsx
│   │   │   ├── billing/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── audit/page.tsx
│   │   │   ├── pharmacy|laboratory|radiology/page.tsx (Coming Soon)
│   │   │   └── layout.tsx (guarded shell)
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── page.tsx (marketing landing)
│   │   ├── layout.tsx + providers.tsx
│   │   └── globals.css
│   ├── auth.ts                   # NextAuth v5 config
│   ├── middleware.ts             # route protection
│   ├── db/{client,schema,seed}.ts
│   ├── features/
│   │   ├── app-shell/{Sidebar,Topbar,AppShell}.tsx
│   │   └── roadmap/ComingSoon.tsx
│   ├── components/ui/*           # shadcn primitives
│   ├── hooks/useUI.ts            # Zustand store (theme, sidebar)
│   ├── lib/{utils,audit}.ts
│   └── services/api.ts           # HTTP client
├── drizzle.config.ts
├── tailwind.config.js
├── tsconfig.json
├── next.config.js
└── package.json
```

### Environment note
`/app/backend/server.py` is a **40-line pure-ASGI reverse proxy** (no FastAPI/Flask/Django) that forwards `/api/*` from port 8001 to Next.js on port 3000. This exists ONLY because the container's supervisor config is read-only and hardcoded to run `uvicorn server:app`. All real backend logic lives in TypeScript inside the Next.js app.

`/app/bootstrap-pg.sh` is an idempotent PostgreSQL bootstrap invoked on backend start (reinstalls postgres if missing, creates the `hms` user + `hms_db` database, and starts the server).

## What's Been Implemented (2026-02, v2)
- ✅ Complete refactor from FastAPI → Next.js 15 App Router
- ✅ Auth.js v5 with Credentials provider + JWT session + role in token
- ✅ Drizzle schema for 11 tables (tenants, users, patients, mrn_counters, departments, services, appointments, consultations, invoices, payments, audit_logs)
- ✅ Seed script + `/api/setup` idempotent bootstrap
- ✅ Marketing landing page (responsive, hero mesh gradient, features, modules strip, CTA)
- ✅ Login + Register (React Hook Form + Zod validation, demo quick-login buttons)
- ✅ Dashboard (KPIs, 7-day area chart, department pie, upcoming appts, outstanding)
- ✅ Patients (list + search + register dialog + detail with tabs)
- ✅ Appointments (list + filters + book dialog + inline status)
- ✅ Consultation workspace (SOAP + vitals + ICD-10 + prescriptions + AI summary)
- ✅ Billing (create invoice + Razorpay MOCK payment)
- ✅ Settings (departments + services + team)
- ✅ Audit logs
- ✅ Coming Soon pages (Pharmacy/Lab/Radiology)
- ✅ Fully responsive (mobile drawer sidebar, responsive tables/forms/cards, touch-friendly)
- ✅ Light + dark mode via Zustand + `document.documentElement.classList`
- ✅ Testing: **43/43 backend tests pass** across two iterations

## Prioritized Backlog
### Phase 2 (P0)
- Pharmacy & Inventory, Laboratory (LIS), IPD & Ward management
- Patient portal (self-service)
- Notifications via Twilio + Resend

### Phase 3 (P1)
- Insurance/TPA claims, Radiology (RIS) + DICOM
- Telemedicine video, real Razorpay live keys
- Subscription-based tenant billing

### Phase 4 (P2)
- FHIR R4 APIs, HL7 v2
- AI-assisted triage/coding, custom report builder
- Multi-language i18n

### Hardening
- Introduce `parseOrThrow(schema, body)` DRY helper in `/app/frontend/src/lib/http.ts`
- Replace `err.message` leakage with sanitized errors
- Add rate limiting + WAF headers before prod deploy
- HIPAA/DPDP compliance audit

## Next Tasks
1. Phase 2 kickoff — pick module (Pharmacy vs Lab)
2. Configure real Razorpay live keys + EMERGENT_LLM_KEY for AI production
3. Add TanStack Query hooks in `features/*/hooks/` for cleaner data-layer
4. Wire notifications (SMS/email) for appointment reminders
