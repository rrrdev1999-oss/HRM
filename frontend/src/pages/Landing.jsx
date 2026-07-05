import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Activity, Shield, Users, Stethoscope, Zap, TrendingUp,
  CheckCircle2, ArrowRight, Sparkles, Heart, Building2
} from "lucide-react";

const Feature = ({ icon: Icon, title, desc }) => (
  <div className="p-6 rounded-2xl border border-border bg-card hover:-translate-y-0.5 transition-transform">
    <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center mb-4 dark:bg-emerald-500/10">
      <Icon className="h-5 w-5" />
    </div>
    <h3 className="font-display font-semibold text-lg mb-1">{title}</h3>
    <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
  </div>
);

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center shadow-lg shadow-emerald-500/20">
              <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-bold tracking-tight">MediSuite</div>
              <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground -mt-1">Hospital OS</div>
            </div>
          </Link>
          <div className="flex-1" />
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#modules" className="hover:text-foreground">Modules</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
          </nav>
          <div className="ml-6 flex items-center gap-2">
            <Link to="/login">
              <Button data-testid="landing-signin-btn" variant="ghost">Sign in</Button>
            </Link>
            <Link to="/register">
              <Button data-testid="landing-getstarted-btn" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative hero-mesh">
        <div className="absolute inset-0 bg-grid opacity-40 pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium mb-6 dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI-assisted clinical workflows are here
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.05]">
              The modern operating system for
              <span className="block bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600 bg-clip-text text-transparent">
                hospitals & clinics.
              </span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl">
              MediSuite unifies EHR, appointments, e-prescriptions, labs, pharmacy, billing and analytics —
              built for multi-tenant healthcare networks in India and beyond.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link to="/register">
                <Button data-testid="hero-cta-primary" size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white h-11 px-6">
                  Start free trial <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button data-testid="hero-cta-secondary" size="lg" variant="outline" className="h-11 px-6">
                  See a live demo
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> HIPAA / DPDP aligned</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Multi-tenant SaaS</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> FHIR R4 ready</span>
            </div>
          </motion.div>

          {/* Preview card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-16 relative"
          >
            <div className="rounded-2xl border border-border bg-card/80 backdrop-blur shadow-2xl shadow-emerald-500/5 overflow-hidden">
              <div className="border-b border-border px-4 py-2.5 flex items-center gap-2 bg-muted/30">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <div className="ml-3 text-xs text-muted-foreground font-mono">app.medisuite.io/dashboard</div>
              </div>
              <div className="grid grid-cols-4 gap-4 p-6 bg-gradient-to-b from-background to-muted/20">
                {[
                  { l: "Patients", v: "12,847", g: "+12%" },
                  { l: "Today's Appts", v: "34", g: "+3" },
                  { l: "Revenue MTD", v: "₹8.24L", g: "+18%" },
                  { l: "Occupancy", v: "72%", g: "+4pt" },
                ].map((k) => (
                  <div key={k.l} className="rounded-xl border border-border bg-card p-4">
                    <div className="text-xs text-muted-foreground uppercase tracking-wider">{k.l}</div>
                    <div className="mt-2 flex items-end justify-between">
                      <div className="font-display text-2xl font-bold tabular-nums">{k.v}</div>
                      <div className="text-xs text-emerald-600 font-semibold">{k.g}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-3">Built for care teams</div>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
              Everything your hospital needs. Nothing you don't.
            </h2>
          </div>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Feature icon={Users} title="Multi-tenant EHR"
              desc="Unique MRN per tenant, longitudinal records, allergies, immunizations, family history and document uploads." />
            <Feature icon={Stethoscope} title="Clinical Workspace"
              desc="SOAP notes, ICD-10 diagnoses, e-prescriptions with interaction warnings and AI clinical summaries." />
            <Feature icon={Zap} title="Smart Scheduling"
              desc="Doctor calendars, walk-in queues, tokens, reminders via SMS/WhatsApp/email and no-show tracking." />
            <Feature icon={TrendingUp} title="Revenue Cycle"
              desc="Consolidated billing across OPD/IPD/pharmacy/lab, Razorpay payments, TPA claims and denial management." />
            <Feature icon={Shield} title="Compliance-first"
              desc="Row-level tenant isolation, immutable audit logs, encryption at rest & in transit, and RBAC + ABAC." />
            <Feature icon={Building2} title="Enterprise scale"
              desc="From single-clinic to multi-facility chains. Region-pinned data residency and 99.9% uptime SLA." />
          </div>
        </div>
      </section>

      {/* Modules strip */}
      <section id="modules" className="border-t border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h3 className="font-display text-2xl md:text-3xl font-bold tracking-tight">One platform, every module.</h3>
            <p className="mt-2 text-muted-foreground">EHR · Appointments · OPD · IPD · Lab · Pharmacy · Radiology · Billing · Insurance · Reports</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {["EHR / EMR","Appointments","OPD & IPD","E-Prescriptions","Laboratory (LIS)","Pharmacy","Radiology","Billing","Insurance","Reports","Patient Portal","Telemedicine","AI Assist","FHIR APIs"].map((m) => (
              <span key={m} className="px-3 py-1.5 rounded-full bg-background border border-border text-xs font-medium">{m}</span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="pricing" className="border-t border-border">
        <div className="max-w-4xl mx-auto px-6 py-24 text-center">
          <Heart className="h-8 w-8 text-emerald-500 mx-auto mb-4" />
          <h3 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
            Ready to modernize your hospital?
          </h3>
          <p className="mt-4 text-lg text-muted-foreground">
            Set up your workspace in minutes. Try MediSuite free — no credit card required.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/register">
              <Button data-testid="cta-signup" size="lg" className="bg-emerald-600 hover:bg-emerald-700 text-white h-11 px-8">
                Start free trial
              </Button>
            </Link>
            <Link to="/login">
              <Button data-testid="cta-login" size="lg" variant="outline" className="h-11 px-8">Sign in</Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div>© {new Date().getFullYear()} MediSuite. Built for modern healthcare.</div>
          <div>HIPAA · GDPR · DPDP · ISO 27001 aligned</div>
        </div>
      </footer>
    </div>
  );
}
