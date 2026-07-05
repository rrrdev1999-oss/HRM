# Hospital Management System (HMS) — SaaS

## Original Problem Statement
Multi-tenant, cloud-native Hospital Management System (SaaS) for hospitals, clinics, and healthcare networks. Phase 1 MVP scope: multi-tenant auth, patient registry (EHR/EMR), appointments, OPD consultations with SOAP notes + e-prescriptions, basic billing with payments, admin dashboard, AI clinical summaries. Target: India (DPDP), auth via JWT, payments via Razorpay, AI via Emergent LLM Key + Gemini 3 Flash.

## User Choices
- **Geography:** India (DPDP)
- **Auth:** JWT-based custom auth (email + password + role)
- **AI:** YES — via Emergent Universal LLM Key + Gemini 3 Flash
- **Payments:** Razorpay (India, INR). MOCK mode until real keys are provided.
- **Design:** Hybrid Healthcare SaaS — Clinical & Clean + Modern SaaS (Stripe/Linear/Vercel inspired), emerald + soft blue palette, dark collapsible sidebar, Inter body + Manrope display, Framer Motion animations, light/dark mode.

## Architecture
- **Backend:** FastAPI (`/app/backend/server.py`) — single file, ~900 lines, JWT httpOnly cookies (`access_token` + `refresh_token`), bcrypt password hashing, brute-force lockout, tenant scoping via `tenant_id` on every collection.
- **Frontend:** React 19 + React Router + Framer Motion + Recharts + shadcn/ui + Tailwind. `src/App.js` routing, `AuthContext` state, `AppLayout` shell, per-page views.
- **DB:** MongoDB (`hms_database`). Collections: `tenants`, `users`, `patients`, `appointments`, `consultations`, `invoices`, `payments`, `departments`, `services`, `audit_logs`, `login_attempts`, `counters` (for MRN sequences per tenant).
- **Integrations:** `emergentintegrations` (Gemini 3 Flash), `razorpay` (test/mock).

## User Personas & Roles
- Super Admin (platform)
- Tenant Admin (Hospital Admin)
- Doctor, Nurse, Receptionist, Lab Tech, Pharmacist, Billing, HR, Auditor
- Patient (self-service portal)

## Core Requirements (Static)
- Multi-tenant with row-level `tenant_id` isolation
- Unique MRN per tenant (via `counters`)
- Role-based access (RBAC)
- Audit trail for administrative actions
- Full EHR with allergies, blood group, DOB, contacts
- Appointments with tokens, status transitions
- OPD consultations with SOAP + ICD-10 diagnoses + e-prescriptions + vitals
- Billing with tax computation and Razorpay payments
- Dashboard with KPIs and analytics

## What's Been Implemented (2026-02)
- ✅ Multi-tenant auth (JWT httpOnly cookies + bcrypt + brute-force lockout)
- ✅ Landing page + Sign in + Register + demo quick-login buttons
- ✅ Patient registry with auto-MRN, search, register dialog, patient detail with tabs (overview/consultations/appointments/invoices)
- ✅ Appointments (calendar-friendly list, book dialog, status transitions, token numbers)
- ✅ OPD consultation workspace (SOAP notes + vitals + ICD-10 diagnoses + e-prescriptions)
- ✅ AI clinical summary via Emergent LLM Key + Gemini 3 Flash
- ✅ Billing (invoice creation with services dropdown, tax computation, Razorpay pay button with MOCK fallback)
- ✅ Settings (departments, services & pricing, team roster)
- ✅ Audit logs for tenant admins
- ✅ Dashboard (KPIs, 7-day activity area chart, department pie chart, upcoming appointments, outstanding)
- ✅ Coming Soon stubs for Pharmacy / Laboratory / Radiology (Phase 2)
- ✅ Seeded demo tenant (Sunrise Multispecialty Hospital) + 5 users + 6 patients + 5 depts + 8 services + 5 appointments + 2 invoices
- ✅ 100% test pass rate (31/31 backend, all critical UI flows)

## Prioritized Backlog

### Phase 2 (P0)
- **Pharmacy & Inventory** — drug master, stock levels, batches, expiry, dispensing
- **Laboratory (LIS)** — test catalog, sample collection, barcoding, result entry, digital sign
- **IPD & Ward management** — bed allocation, transfer, discharge, eMAR
- **Patient portal** — self-service booking, view records, pay bills, message doctor
- **Notifications** — SMS/WhatsApp/Email reminders (Twilio + Resend)

### Phase 3 (P1)
- Insurance claims + TPA workflows
- Radiology (RIS) with DICOM viewer hook
- Telemedicine video consultations
- Real Razorpay live keys + subscription billing per tenant

### Phase 4 (P2)
- FHIR R4 external APIs
- HL7 v2 hooks
- AI-assisted triage & coding suggestions
- Advanced analytics + custom report builder
- Multi-language i18n (Hindi, Tamil, etc.)

### Non-functional hardening
- HIPAA / DPDP compliance audit
- Row-level tenant enforcement middleware
- Split `server.py` into routers
- Batch N+1 queries in `/api/appointments` and `/api/dashboard/stats`
- Real IP handling via X-Forwarded-For for brute-force lockout
- DialogDescription for a11y

## Next Tasks
1. Phase 2 kickoff: Pharmacy + LIS modules
2. Configure real Razorpay live keys (currently MOCK)
3. Turn on SMS/WhatsApp reminders for appointments
4. Refactor `server.py` into modular routers before it exceeds 1200 lines
