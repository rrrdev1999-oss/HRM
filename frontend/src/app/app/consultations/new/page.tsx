"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Activity, Loader2, Plus, Save, Sparkles, Stethoscope, X } from "lucide-react";

export default function ConsultationPage() {
  const params = useSearchParams();
  const patientId = params.get("patient");
  const appointmentId = params.get("appointment");
  const router = useRouter();

  const { data: patientData } = useQuery({
    queryKey: ["patient", patientId], enabled: !!patientId,
    queryFn: () => api.get(`/api/patients/${patientId}`),
  });
  const patient = patientData?.patient;

  const [form, setForm] = useState<any>({
    chief_complaint: "", subjective: "", objective: "", assessment: "", plan: "",
    vitals: { bp: "", pulse: "", temp: "", spo2: "", weight: "", height: "" },
    diagnoses: [], prescriptions: [], ai_summary: "",
  });
  const [dx, setDx] = useState({ code: "", label: "" });
  const [rx, setRx] = useState({ drug: "", dose: "", freq: "", duration: "" });

  const setVital = (k: string, v: string) => setForm((f: any) => ({ ...f, vitals: { ...f.vitals, [k]: v } }));
  const addDx = () => { if (!dx.label) return; setForm((f: any) => ({ ...f, diagnoses: [...f.diagnoses, dx] })); setDx({ code: "", label: "" }); };
  const addRx = () => { if (!rx.drug) return; setForm((f: any) => ({ ...f, prescriptions: [...f.prescriptions, rx] })); setRx({ drug: "", dose: "", freq: "", duration: "" }); };

  const ai = useMutation({
    mutationFn: () => api.post("/api/ai/summarize-notes", form),
    onSuccess: (d: any) => { setForm((f: any) => ({ ...f, ai_summary: d.summary })); toast.success("Clinical summary generated"); },
    onError: (e: any) => toast.error(e.message),
  });

  const save = useMutation({
    mutationFn: () => api.post("/api/consultations", { ...form, patient_id: patientId, appointment_id: appointmentId || null }),
    onSuccess: () => { toast.success("Consultation saved"); router.push(`/app/patients/${patientId}`); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Clinical Workspace</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight" data-testid="consultation-title">New consultation</h1>
          {patient && (
            <div className="mt-2 flex items-center gap-2 text-sm flex-wrap">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-xs font-semibold">{patient.name?.[0]}</div>
              <span className="font-semibold">{patient.name}</span>
              <span className="text-muted-foreground">· {patient.mrn}</span>
              {patient.allergies?.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded bg-amber-100 text-amber-700 text-xs font-semibold dark:bg-amber-500/20 dark:text-amber-300">
                  Allergies: {patient.allergies.join(", ")}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button data-testid="save-consultation-btn" onClick={() => save.mutate()} disabled={!patientId || save.isPending}>
            {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-1.5" /> Save</>}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <h2 className="font-display text-lg font-semibold mb-3 sm:mb-4 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-emerald-600" /> Chief complaint
            </h2>
            <Textarea data-testid="cc-input" value={form.chief_complaint} rows={2}
                      placeholder="e.g., Fever, cough, and body aches for 3 days"
                      onChange={(e) => setForm({ ...form, chief_complaint: e.target.value })} />
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <h2 className="font-display text-lg font-semibold mb-1">SOAP notes</h2>
            <p className="text-xs text-muted-foreground mb-4">Subjective · Objective · Assessment · Plan</p>
            <div className="grid gap-4">
              {(["subjective", "objective", "assessment", "plan"] as const).map((k, i) => (
                <div key={k}>
                  <Label className="text-xs uppercase tracking-widest text-muted-foreground">
                    {["S — Subjective", "O — Objective", "A — Assessment", "P — Plan"][i]}
                  </Label>
                  <Textarea data-testid={`soap-${k[0]}`} value={(form as any)[k]} rows={3}
                            onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <h2 className="font-display text-lg font-semibold mb-3">Diagnoses (ICD-10)</h2>
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <Input data-testid="dx-code" placeholder="Code (e.g., J00)" className="sm:w-40" value={dx.code} onChange={(e) => setDx({ ...dx, code: e.target.value })} />
              <Input data-testid="dx-label" placeholder="Diagnosis" value={dx.label} onChange={(e) => setDx({ ...dx, label: e.target.value })} />
              <Button data-testid="dx-add" onClick={addDx} variant="outline" className="shrink-0"><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="space-y-1.5">
              {form.diagnoses.map((d: any, i: number) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
                  <span className="font-mono text-xs text-emerald-600">{d.code}</span>
                  <span className="flex-1 break-words">{d.label}</span>
                  <button onClick={() => setForm((f: any) => ({ ...f, diagnoses: f.diagnoses.filter((_: any, x: number) => x !== i) }))}>
                    <X className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                  </button>
                </div>
              ))}
              {form.diagnoses.length === 0 && <div className="text-xs text-muted-foreground py-2">No diagnoses added.</div>}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <h2 className="font-display text-lg font-semibold mb-3">E-Prescription</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
              <Input data-testid="rx-drug" placeholder="Drug" value={rx.drug} onChange={(e) => setRx({ ...rx, drug: e.target.value })} />
              <Input data-testid="rx-dose" placeholder="Dose" value={rx.dose} onChange={(e) => setRx({ ...rx, dose: e.target.value })} />
              <Input data-testid="rx-freq" placeholder="Freq (BD)" value={rx.freq} onChange={(e) => setRx({ ...rx, freq: e.target.value })} />
              <div className="flex gap-2">
                <Input data-testid="rx-duration" placeholder="Duration" value={rx.duration} onChange={(e) => setRx({ ...rx, duration: e.target.value })} />
                <Button data-testid="rx-add" onClick={addRx} variant="outline" className="shrink-0"><Plus className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="space-y-1.5">
              {form.prescriptions.map((r: any, i: number) => (
                <div key={i} className="grid grid-cols-2 lg:grid-cols-4 items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
                  <span className="font-semibold">{r.drug}</span>
                  <span className="text-muted-foreground">{r.dose}</span>
                  <span className="text-muted-foreground">{r.freq}</span>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">{r.duration}</span>
                    <button onClick={() => setForm((f: any) => ({ ...f, prescriptions: f.prescriptions.filter((_: any, x: number) => x !== i) }))}>
                      <X className="h-4 w-4 text-muted-foreground hover:text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
              {form.prescriptions.length === 0 && <div className="text-xs text-muted-foreground py-2">No prescriptions added.</div>}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
            <h2 className="font-display text-lg font-semibold mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-600" /> Vitals
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(["bp", "pulse", "temp", "spo2", "weight", "height"] as const).map((v) => (
                <div key={v}>
                  <Label className="text-xs capitalize">{v === "bp" ? "BP (mmHg)" : v === "spo2" ? "SpO₂ %" : v}</Label>
                  <Input data-testid={`v-${v}`} value={form.vitals[v]} onChange={(e) => setVital(v, e.target.value)} />
                </div>
              ))}
            </div>
          </div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-blue-50 p-4 sm:p-6 dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-blue-500/10">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" /> AI Summary
              </h2>
              <Button size="sm" data-testid="ai-generate-btn" onClick={() => ai.mutate()} disabled={ai.isPending}>
                {ai.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Concise clinical summary from SOAP notes.</p>
            {form.ai_summary ? (
              <div data-testid="ai-summary-output"
                className="whitespace-pre-wrap text-sm leading-relaxed rounded-lg bg-white/70 dark:bg-slate-900/40 p-4 border border-emerald-200/50 dark:border-emerald-500/20">
                {form.ai_summary}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground italic p-4 rounded-lg bg-white/40 dark:bg-slate-900/30 border border-dashed border-emerald-300/50">
                Fill in SOAP notes above, then click &quot;Generate&quot;.
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
