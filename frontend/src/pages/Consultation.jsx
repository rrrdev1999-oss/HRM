import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import api, { formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Sparkles, Plus, X, Loader2, Save, Stethoscope, Activity } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Consultation() {
  const [params] = useSearchParams();
  const patientId = params.get("patient");
  const appointmentId = params.get("appointment");
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [form, setForm] = useState({
    chief_complaint: "",
    subjective: "",
    objective: "",
    assessment: "",
    plan: "",
    vitals: { bp: "", pulse: "", temp: "", spo2: "", weight: "", height: "" },
    diagnoses: [],
    prescriptions: [],
    ai_summary: "",
  });
  const [newDx, setNewDx] = useState({ code: "", label: "" });
  const [newRx, setNewRx] = useState({ drug: "", dose: "", freq: "", duration: "" });
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (patientId) api.get(`/patients/${patientId}`).then((r) => setPatient(r.data.patient));
  }, [patientId]);

  const setVital = (k, v) => setForm((f) => ({ ...f, vitals: { ...f.vitals, [k]: v } }));

  const addDx = () => {
    if (!newDx.label) return;
    setForm((f) => ({ ...f, diagnoses: [...f.diagnoses, newDx] }));
    setNewDx({ code: "", label: "" });
  };
  const addRx = () => {
    if (!newRx.drug) return;
    setForm((f) => ({ ...f, prescriptions: [...f.prescriptions, newRx] }));
    setNewRx({ drug: "", dose: "", freq: "", duration: "" });
  };

  const genAi = async () => {
    setAiLoading(true);
    try {
      const { data } = await api.post("/ai/summarize-notes", {
        chief_complaint: form.chief_complaint,
        subjective: form.subjective,
        objective: form.objective,
        assessment: form.assessment,
        plan: form.plan,
        vitals: form.vitals,
        diagnoses: form.diagnoses,
        prescriptions: form.prescriptions,
      });
      setForm((f) => ({ ...f, ai_summary: data.summary }));
      toast.success("Clinical summary generated");
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    } finally {
      setAiLoading(false);
    }
  };

  const save = async () => {
    if (!patientId) { toast.error("Select a patient first"); return; }
    setSaving(true);
    try {
      const payload = { ...form, patient_id: patientId, appointment_id: appointmentId || null };
      const { data } = await api.post("/consultations", payload);
      toast.success("Consultation saved");
      navigate(`/app/patients/${patientId}`);
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1400px]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Clinical Workspace</div>
          <h1 className="font-display text-3xl font-bold tracking-tight" data-testid="consultation-title">New consultation</h1>
          {patient && (
            <div className="mt-2 flex items-center gap-2 text-sm">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-xs font-semibold">
                {patient.name?.[0]}
              </div>
              <span className="font-semibold">{patient.name}</span>
              <span className="text-muted-foreground">· {patient.mrn}</span>
              {patient.allergies?.length > 0 && (
                <span className="ml-3 px-2 py-0.5 rounded bg-amber-100 text-amber-700 text-xs font-semibold dark:bg-amber-500/20 dark:text-amber-300">
                  Allergies: {patient.allergies.join(", ")}
                </span>
              )}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button data-testid="save-consultation-btn" onClick={save} disabled={saving || !patientId}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-1.5" /> Save consultation</>}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* SOAP */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-emerald-600" /> Chief complaint
            </h2>
            <Textarea data-testid="cc-input" value={form.chief_complaint} onChange={(e) => setForm({...form, chief_complaint: e.target.value})}
                      rows={2} placeholder="e.g., Fever, cough, and body aches for 3 days" />
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold mb-1">SOAP notes</h2>
            <p className="text-xs text-muted-foreground mb-4">Subjective · Objective · Assessment · Plan</p>
            <div className="grid gap-4">
              <div>
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">S — Subjective</Label>
                <Textarea data-testid="soap-s" value={form.subjective} rows={3} placeholder="Patient's account: symptoms, history, complaints…"
                          onChange={(e) => setForm({...form, subjective: e.target.value})} />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">O — Objective</Label>
                <Textarea data-testid="soap-o" value={form.objective} rows={3} placeholder="Findings on examination, vitals, lab results…"
                          onChange={(e) => setForm({...form, objective: e.target.value})} />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">A — Assessment</Label>
                <Textarea data-testid="soap-a" value={form.assessment} rows={2} placeholder="Clinical impression / working diagnosis…"
                          onChange={(e) => setForm({...form, assessment: e.target.value})} />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-widest text-muted-foreground">P — Plan</Label>
                <Textarea data-testid="soap-p" value={form.plan} rows={2} placeholder="Treatment plan, further tests, follow-up…"
                          onChange={(e) => setForm({...form, plan: e.target.value})} />
              </div>
            </div>
          </div>

          {/* Diagnoses */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold mb-3">Diagnoses (ICD-10)</h2>
            <div className="flex gap-2 mb-3">
              <Input data-testid="dx-code" placeholder="Code (e.g., J00)" className="w-40" value={newDx.code} onChange={(e) => setNewDx({...newDx, code: e.target.value})} />
              <Input data-testid="dx-label" placeholder="Diagnosis" value={newDx.label} onChange={(e) => setNewDx({...newDx, label: e.target.value})} />
              <Button data-testid="dx-add" onClick={addDx} variant="outline"><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="space-y-1.5">
              {form.diagnoses.map((d, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
                  <span className="font-mono text-xs text-emerald-600">{d.code}</span>
                  <span className="flex-1">{d.label}</span>
                  <button onClick={() => setForm((f) => ({...f, diagnoses: f.diagnoses.filter((_,x) => x !== i)}))}
                          className="text-muted-foreground hover:text-red-500"><X className="h-4 w-4" /></button>
                </div>
              ))}
              {form.diagnoses.length === 0 && <div className="text-xs text-muted-foreground py-2">No diagnoses added yet.</div>}
            </div>
          </div>

          {/* Prescriptions */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold mb-3">E-Prescription</h2>
            <div className="grid grid-cols-4 gap-2 mb-3">
              <Input data-testid="rx-drug" placeholder="Drug name" value={newRx.drug} onChange={(e) => setNewRx({...newRx, drug: e.target.value})} />
              <Input data-testid="rx-dose" placeholder="Dose (e.g., 500mg)" value={newRx.dose} onChange={(e) => setNewRx({...newRx, dose: e.target.value})} />
              <Input data-testid="rx-freq" placeholder="Frequency (e.g., BD)" value={newRx.freq} onChange={(e) => setNewRx({...newRx, freq: e.target.value})} />
              <div className="flex gap-2">
                <Input data-testid="rx-duration" placeholder="Duration (e.g., 5 days)" value={newRx.duration} onChange={(e) => setNewRx({...newRx, duration: e.target.value})} />
                <Button data-testid="rx-add" onClick={addRx} variant="outline"><Plus className="h-4 w-4" /></Button>
              </div>
            </div>
            <div className="space-y-1.5">
              {form.prescriptions.map((r, i) => (
                <div key={i} className="grid grid-cols-4 items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
                  <span className="font-semibold">{r.drug}</span>
                  <span className="text-muted-foreground">{r.dose}</span>
                  <span className="text-muted-foreground">{r.freq}</span>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">{r.duration}</span>
                    <button onClick={() => setForm((f) => ({...f, prescriptions: f.prescriptions.filter((_,x) => x !== i)}))}
                            className="text-muted-foreground hover:text-red-500"><X className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
              {form.prescriptions.length === 0 && <div className="text-xs text-muted-foreground py-2">No prescriptions added yet.</div>}
            </div>
          </div>
        </div>

        {/* Right side: vitals + AI */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display text-lg font-semibold mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-600" /> Vitals
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs">BP (mmHg)</Label><Input data-testid="v-bp" placeholder="120/80" value={form.vitals.bp} onChange={(e) => setVital("bp", e.target.value)} /></div>
              <div><Label className="text-xs">Pulse</Label><Input data-testid="v-pulse" placeholder="72" value={form.vitals.pulse} onChange={(e) => setVital("pulse", e.target.value)} /></div>
              <div><Label className="text-xs">Temp (°F)</Label><Input data-testid="v-temp" placeholder="98.6" value={form.vitals.temp} onChange={(e) => setVital("temp", e.target.value)} /></div>
              <div><Label className="text-xs">SpO₂ (%)</Label><Input data-testid="v-spo2" placeholder="98" value={form.vitals.spo2} onChange={(e) => setVital("spo2", e.target.value)} /></div>
              <div><Label className="text-xs">Weight (kg)</Label><Input data-testid="v-weight" placeholder="70" value={form.vitals.weight} onChange={(e) => setVital("weight", e.target.value)} /></div>
              <div><Label className="text-xs">Height (cm)</Label><Input data-testid="v-height" placeholder="170" value={form.vitals.height} onChange={(e) => setVital("height", e.target.value)} /></div>
            </div>
          </div>

          <motion.div
            className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-blue-50 p-6 dark:border-emerald-500/30 dark:from-emerald-500/10 dark:to-blue-500/10"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" /> AI Clinical Summary
              </h2>
              <Button size="sm" data-testid="ai-generate-btn" onClick={genAi} disabled={aiLoading}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Auto-generate a concise summary from SOAP notes using Gemini 3 Flash.</p>
            {form.ai_summary ? (
              <div className="whitespace-pre-wrap text-sm leading-relaxed rounded-lg bg-white/70 dark:bg-slate-900/40 p-4 border border-emerald-200/50 dark:border-emerald-500/20"
                   data-testid="ai-summary-output">
                {form.ai_summary}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground italic p-4 rounded-lg bg-white/40 dark:bg-slate-900/30 border border-dashed border-emerald-300/50">
                Fill in SOAP notes above, then click "Generate" to get an AI-summarized clinical note.
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
