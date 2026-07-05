import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api, { formatApiError } from "@/lib/api";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Phone, Mail, MapPin, Cake, Droplet, AlertTriangle,
  Stethoscope, Receipt, Calendar as CalIcon, Plus, Loader2
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

const currency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function PatientDetail() {
  const { pid } = useParams();
  const nav = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/patients/${pid}`).then((r) => setData(r.data)).catch(() => setData({}));
  }, [pid]);

  if (!data) return <Skeleton className="h-64 w-full" />;
  const p = data.patient;
  if (!p) return <div>Not found</div>;

  const age = p.dob ? Math.floor((Date.now() - new Date(p.dob).getTime()) / (365.25 * 86400 * 1000)) : "—";

  return (
    <div className="max-w-[1400px]">
      <button onClick={() => nav(-1)} data-testid="patient-back-btn"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to patients
      </button>

      {/* Header card */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-border bg-card p-6 mb-4">
        <div className="flex flex-wrap items-start gap-6">
          <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-2xl font-display font-bold shadow-lg shadow-emerald-500/20">
            {p.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-[240px]">
            <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest" data-testid="patient-mrn">{p.mrn}</div>
            <h1 className="font-display text-3xl font-bold tracking-tight mt-1" data-testid="patient-name">{p.name}</h1>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Cake className="h-4 w-4" />{age} yrs · <span className="capitalize">{p.gender}</span></span>
              {p.phone && <span className="flex items-center gap-1.5"><Phone className="h-4 w-4" />{p.phone}</span>}
              {p.email && <span className="flex items-center gap-1.5"><Mail className="h-4 w-4" />{p.email}</span>}
              {p.blood_group && <span className="flex items-center gap-1.5"><Droplet className="h-4 w-4 text-red-500" />{p.blood_group}</span>}
              {p.address && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{p.address}</span>}
            </div>
            {p.allergies?.length > 0 && (
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span className="text-xs font-semibold uppercase text-muted-foreground">Allergies:</span>
                {p.allergies.map((a) => (
                  <Badge key={a} variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30">
                    {a}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Link to={`/app/consultations/new?patient=${p.id}`}>
              <Button data-testid="patient-new-consult-btn" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Stethoscope className="h-4 w-4 mr-1.5" /> New consultation
              </Button>
            </Link>
            <Link to={`/app/billing?patient=${p.id}`}>
              <Button variant="outline" data-testid="patient-new-invoice-btn">
                <Receipt className="h-4 w-4 mr-1.5" /> Create invoice
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="overview">
        <TabsList className="mb-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="consultations" data-testid="tab-consults">Consultations ({data.consultations?.length || 0})</TabsTrigger>
          <TabsTrigger value="appointments" data-testid="tab-appts">Appointments ({data.appointments?.length || 0})</TabsTrigger>
          <TabsTrigger value="invoices" data-testid="tab-invoices">Invoices ({data.invoices?.length || 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground mb-3">Recent visits</div>
              {data.consultations?.length === 0 && <div className="text-sm text-muted-foreground">No consultations yet.</div>}
              <div className="space-y-3">
                {data.consultations?.slice(0, 4).map((c) => (
                  <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/40">
                    <Stethoscope className="h-4 w-4 mt-0.5 text-emerald-600" />
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{c.chief_complaint || "General consultation"}</div>
                      <div className="text-xs text-muted-foreground">{c.doctor_name} · {c.created_at?.slice(0,10)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground mb-3">Financial summary</div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Total billed</div>
                  <div className="font-display text-2xl font-bold tabular-nums">
                    {currency(data.invoices?.reduce((s, i) => s + (i.total || 0), 0))}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Paid</div>
                  <div className="font-display text-2xl font-bold tabular-nums text-emerald-600">
                    {currency(data.invoices?.reduce((s, i) => s + (i.amount_paid || 0), 0))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="consultations">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            {data.consultations?.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">
                No consultations recorded. <Link to={`/app/consultations/new?patient=${p.id}`} className="text-emerald-600 hover:underline">Start a consultation</Link>.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {data.consultations.map((c) => (
                  <div key={c.id} className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-display font-semibold">{c.chief_complaint || "Consultation"}</div>
                      <span className="text-xs text-muted-foreground">{c.created_at?.slice(0,10)}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2">by {c.doctor_name}</div>
                    {c.assessment && <div className="text-sm mt-2"><span className="font-semibold">Assessment:</span> {c.assessment}</div>}
                    {c.diagnoses?.length > 0 && (
                      <div className="mt-2 flex gap-1.5 flex-wrap">
                        {c.diagnoses.map((d, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{d.code} · {d.label}</Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="appointments">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            {data.appointments?.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">No appointments.</div>
            ) : (
              <table className="hms-table">
                <thead><tr><th>Date</th><th>Reason</th><th>Status</th><th>Token</th></tr></thead>
                <tbody>
                  {data.appointments.map((a) => (
                    <tr key={a.id}>
                      <td className="tabular-nums">{a.scheduled_at?.slice(0,16).replace("T", " ")}</td>
                      <td>{a.reason || "—"}</td>
                      <td><Badge variant="outline" className="capitalize">{a.status?.replace("_", " ")}</Badge></td>
                      <td className="font-mono">#{a.token}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </TabsContent>

        <TabsContent value="invoices">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            {data.invoices?.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">No invoices.</div>
            ) : (
              <table className="hms-table">
                <thead><tr><th>Invoice #</th><th>Date</th><th>Total</th><th>Paid</th><th>Status</th></tr></thead>
                <tbody>
                  {data.invoices.map((i) => (
                    <tr key={i.id}>
                      <td className="font-mono text-xs">{i.invoice_no}</td>
                      <td>{i.created_at?.slice(0,10)}</td>
                      <td className="tabular-nums">{currency(i.total)}</td>
                      <td className="tabular-nums">{currency(i.amount_paid)}</td>
                      <td>
                        <Badge className={
                          i.status === "paid" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                          : i.status === "partial" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                          : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                        }>{i.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
