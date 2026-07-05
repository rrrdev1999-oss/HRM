# PRD — IT Memorial Hospital, Muzaffarpur (Web)

## Problem Statement (verbatim summary)
Design and build a premium, enterprise-grade responsive website for IT Memorial Hospital — a multi-speciality hospital in Bhikhanpur, Muzaffarpur (24x7 emergency, +91 93345 00482). Reference: Apollo/Fortis/Medanta/Max/Cleveland Clinic. Brand colors: #0057B8, #16A34A, #38BDF8, #DC2626. Fonts: Poppins headings, Inter body (built with Fraunces display + Inter for a premium editorial feel). Sections required: Hero, Stats, About, Why Choose Us, Departments (20+), Doctors, Facilities, Emergency, Health Packages, Patient Journey, Testimonials, Awards, Gallery, Insurance, Blog, FAQ, Contact + multi-step Appointment Booking, AI chat, dark mode.

## Stack
- Frontend: React 19 (JS) + Tailwind + Shadcn UI + Framer Motion + Lucide + Sonner (via CRA)
- Backend: FastAPI + Motor (MongoDB)
- AI: Claude Sonnet 4.5 via Emergent LLM Universal Key (SSE streaming)

## User Personas
- Patients & families researching hospitals in Muzaffarpur
- Emergency callers who need the 24x7 number visible everywhere
- OPD patients booking online appointments
- Insurance holders checking cashless empanelment

## Implemented (Feb 2026)
- Premium single-page marketing site with 18 sections
- Sticky glass navbar with dark mode toggle, top emergency bar, scroll progress bar
- Hero with 3 CTAs, floating info cards, animated stats counter
- 20+ department grid, 6 doctor cards, facilities bento grid, emergency hero
- 6 health packages, patient journey timeline, testimonials slider + awards
- Masonry gallery with lightbox, insurance marquee, blog cards, FAQ accordion
- Full contact form + Google Maps embed
- 5-step Appointment Booking dialog (Department → Doctor → Date/Time → Details → Confirmation) → persisted in MongoDB
- Newsletter subscription → persisted in MongoDB
- AI health assistant "Aarogya" (Claude Sonnet 4.5, SSE-streamed) with session persistence in MongoDB
- Floating emergency call, WhatsApp, and AI chat buttons
- Dark mode across every section, mobile responsive

## Backend Endpoints
- GET  /api/  — health
- POST /api/appointments — create appointment
- GET  /api/appointments — list
- POST /api/contact — contact message
- POST /api/newsletter — subscribe (400 on duplicate)
- POST /api/chat — SSE streaming chat with Aarogya

## Backlog / Next
- P1: Email/WhatsApp confirmation on appointment booking (needs Resend / SendGrid / Twilio key)
- P1: Doctor profile pages, department detail pages, blog article reader
- P1: Patient Portal (login, my appointments, reports)
- P2: Doctor & Admin dashboards, careers portal, multilingual (Hindi) toggle
- P2: Real content — replace placeholder doctor names & photos with actual hospital roster
