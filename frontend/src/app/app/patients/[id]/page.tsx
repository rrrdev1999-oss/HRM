"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QRCodeSVG } from "qrcode.react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { api } from "@/services/api";
import { inr } from "@/lib/utils";
import { usePatient, useUpdatePatient, useDeactivatePatient } from "@/features/patients/hooks";
import { PatientForm } from "@/features/patients/PatientForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertTriangle, ArrowLeft, Cake, Download, Droplet, FileText, Loader2, Mail,
  MapPin, Pencil, Phone, Pill, Plus, QrCode, Receipt, Shield, Stethoscope,
  Trash2, Upload, UserX, Activity, MessageSquare, Clock,
} from "lucide-react";

function age(dob?: string | null) {
  if (!dob) return "—";
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400000));
}

export default function PatientProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data, isLoading } = usePatient(params.id);
  const doctorsQ = useQuery({ queryKey: ["doctors"], queryFn: () => api.get(`/api/users?role=doctor`) });
  const update = useUpdatePatient(params.id);
  const deactivate = useDeactivatePatient();
  const [editOpen, setEditOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  if (isLoading || !data) return <div className="space-y-3"><Skeleton className="h-24 w-full" /><Skeleton className="h-64 w-full" /></div>;
  if (!data.patient) return <div className="text-sm text-muted-foreground">Patient not found.</div>;
  const p = data.patient;

  const onEdit = async (payload: any) => {
    try { await update.mutateAsync(payload); toast.success("Patient updated"); setEditOpen(false); }
    catch (e: any) { toast.error(e.message); }
  };
  const onDeactivate = async () => {
    if (!confirm("Deactivate this patient? They can be reactivated later.")) return;
    await deactivate.mutateAsync(p.id);
    toast.success("Patient deactivated");
    qc.invalidateQueries({ queryKey: ["patient", p.id] });
  };

  return (
    <div className="max-w-[1400px] mx-auto">
      <button onClick={() => router.back()} data-testid="patient-back-btn"
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to patients
      </button>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-card p-4 sm:p-6 mb-4">
        <div className="flex flex-wrap items-start gap-4 sm:gap-6">
          <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-2xl font-display font-bold shadow-lg shadow-emerald-500/20 shrink-0 overflow-hidden">
            {p.photoUrl ? <img src={p.photoUrl} alt={p.name} className="h-full w-full object-cover" /> : p.name?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-[220px]">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest" data-testid="patient-mrn">{p.mrn}</div>
              <Badge variant={p.status === "active" ? "default" : p.status === "deceased" ? "destructive" : "secondary"} data-testid="patient-status-badge">{p.status}</Badge>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1" data-testid="patient-name">{p.name}</h1>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Cake className="h-4 w-4" />{age(p.dob)} yrs · <span className="capitalize">{p.gender}</span></span>
              {p.phone && <span className="flex items-center gap-1.5"><Phone className="h-4 w-4" />{p.phone}</span>}
              {p.email && <span className="flex items-center gap-1.5"><Mail className="h-4 w-4" />{p.email}</span>}
              {p.bloodGroup && <span className="flex items-center gap-1.5"><Droplet className="h-4 w-4 text-red-500" />{p.bloodGroup}</span>}
              {p.doctorName && <span className="flex items-center gap-1.5"><Stethoscope className="h-4 w-4" />{p.doctorName}</span>}
              {(p.city || p.address) && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{[p.address, p.city, p.state].filter(Boolean).join(", ")}</span>}
            </div>
            {p.allergies?.length > 0 && (
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span className="text-xs font-semibold uppercase text-muted-foreground">Allergies:</span>
                {p.allergies.map((a: string) => <Badge key={a} variant="warning">{a}</Badge>)}
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            <Button variant="outline" size="sm" onClick={() => setQrOpen(true)} data-testid="patient-qr-btn"><QrCode className="h-4 w-4 mr-1.5" /> QR</Button>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)} data-testid="patient-edit-btn"><Pencil className="h-4 w-4 mr-1.5" /> Edit</Button>
            {p.status !== "inactive" && (
              <Button variant="outline" size="sm" onClick={onDeactivate} data-testid="patient-deactivate-btn">
                <UserX className="h-4 w-4 mr-1.5" /> Deactivate
              </Button>
            )}
            <Link href={`/app/consultations/new?patient=${p.id}`}>
              <Button size="sm" data-testid="patient-new-consult-btn"><Stethoscope className="h-4 w-4 mr-1.5" /> New consult</Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
          <TabsList className="mb-4 whitespace-nowrap">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="medical" data-testid="tab-medical">Medical History</TabsTrigger>
            <TabsTrigger value="appointments" data-testid="tab-appts">Appointments ({data.appointments?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="prescriptions" data-testid="tab-rx">Prescriptions</TabsTrigger>
            <TabsTrigger value="lab" data-testid="tab-lab">Lab Reports</TabsTrigger>
            <TabsTrigger value="billing" data-testid="tab-billing">Billing ({data.invoices?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="documents" data-testid="tab-docs">Documents ({data.documents?.length ?? 0})</TabsTrigger>
            <TabsTrigger value="timeline" data-testid="tab-timeline">Timeline</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <InfoCard title="Personal">
              <KV label="DOB" value={p.dob} />
              <KV label="Age" value={`${age(p.dob)} yrs`} />
              <KV label="Gender" value={<span className="capitalize">{p.gender}</span>} />
              <KV label="Blood group" value={p.bloodGroup} />
            </InfoCard>
            <InfoCard title="Contact">
              <KV label="Phone" value={p.phone} />
              <KV label="Email" value={p.email} />
              <KV label="Address" value={[p.address, p.city, p.state, p.pincode].filter(Boolean).join(", ")} />
            </InfoCard>
            <InfoCard title="Emergency">
              <KV label="Name" value={p.emergencyContactName} />
              <KV label="Phone" value={p.emergencyContactPhone} />
              <KV label="Relation" value={p.emergencyContactRelation} />
            </InfoCard>
            <InfoCard title="Insurance">
              <KV label="Provider" value={p.insuranceProvider} />
              <KV label="Number" value={p.insuranceNumber} />
            </InfoCard>
            <InfoCard title="Financial summary">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-muted-foreground">Total billed</div>
                  <div className="font-display text-xl font-bold tabular-nums">{inr((data.invoices ?? []).reduce((s: number, i: any) => s + (i.total ?? 0), 0))}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Paid</div>
                  <div className="font-display text-xl font-bold tabular-nums text-emerald-600">{inr((data.invoices ?? []).reduce((s: number, i: any) => s + (i.amountPaid ?? 0), 0))}</div>
                </div>
              </div>
            </InfoCard>
            <InfoCard title="Notes">
              <p className="text-sm whitespace-pre-wrap">{p.notes || <span className="text-muted-foreground">No notes.</span>}</p>
            </InfoCard>
          </div>
        </TabsContent>

        <TabsContent value="medical">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <InfoCard title="Allergies">
              {p.allergies?.length ? (
                <div className="flex flex-wrap gap-1.5">{p.allergies.map((a: string) => <Badge key={a} variant="warning">{a}</Badge>)}</div>
              ) : <span className="text-sm text-muted-foreground">No known allergies.</span>}
            </InfoCard>
            <InfoCard title="Current medications">
              {p.currentMedications?.length ? (
                <ul className="list-disc list-inside text-sm space-y-1">{p.currentMedications.map((m: string) => <li key={m}>{m}</li>)}</ul>
              ) : <span className="text-sm text-muted-foreground">None recorded.</span>}
            </InfoCard>
            <InfoCard title="Past medical history">
              <p className="text-sm whitespace-pre-wrap">{p.medicalHistory || <span className="text-muted-foreground">Not documented.</span>}</p>
            </InfoCard>
            <InfoCard title="Family history">
              <p className="text-sm whitespace-pre-wrap">{p.familyHistory || <span className="text-muted-foreground">Not documented.</span>}</p>
            </InfoCard>
          </div>
        </TabsContent>

        <TabsContent value="appointments">
          <ListTable
            rows={data.appointments ?? []}
            empty="No appointments."
            headers={["Date", "Reason", "Status", "Token"]}
          >
            {(a: any) => (
              <>
                <td className="tabular-nums">{new Date(a.scheduledAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td>{a.reason ?? "—"}</td>
                <td><Badge variant="outline" className="capitalize">{a.status?.replace("_", " ")}</Badge></td>
                <td className="font-mono">#{a.token}</td>
              </>
            )}
          </ListTable>
        </TabsContent>

        <TabsContent value="prescriptions">
          <PrescriptionsView consultations={data.consultations ?? []} />
        </TabsContent>

        <TabsContent value="lab">
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 sm:p-12 text-center">
            <Activity className="h-8 w-8 mx-auto mb-3 text-emerald-500" />
            <div className="font-display text-lg font-semibold">No lab reports yet</div>
            <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
              Laboratory module (LIS) arrives in Phase 2. Once live, ordered tests and results will appear here.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="billing">
          <ListTable rows={data.invoices ?? []} empty="No invoices."
            headers={["Invoice #", "Date", "Total", "Paid", "Status"]}>
            {(i: any) => (
              <>
                <td className="font-mono text-xs">{i.invoiceNo}</td>
                <td>{String(i.createdAt).slice(0, 10)}</td>
                <td className="tabular-nums">{inr(i.total)}</td>
                <td className="tabular-nums">{inr(i.amountPaid)}</td>
                <td><Badge variant={i.status === "paid" ? "default" : i.status === "partial" ? "warning" : "destructive"}>{i.status}</Badge></td>
              </>
            )}
          </ListTable>
        </TabsContent>

        <TabsContent value="documents">
          <DocumentsPanel patientId={p.id} docs={data.documents ?? []} />
        </TabsContent>

        <TabsContent value="timeline">
          <TimelinePanel patientId={p.id} events={data.timeline ?? []} />
        </TabsContent>
      </Tabs>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit patient</DialogTitle>
            <DialogDescription>Update demographics, contact, medical, and insurance information.</DialogDescription>
          </DialogHeader>
          <PatientForm
            defaultValues={{
              ...p,
              blood_group: p.bloodGroup,
              medical_history: p.medicalHistory,
              current_medications: p.currentMedications ?? [],
              family_history: p.familyHistory,
              emergency_contact_name: p.emergencyContactName,
              emergency_contact_phone: p.emergencyContactPhone,
              emergency_contact_relation: p.emergencyContactRelation,
              insurance_provider: p.insuranceProvider,
              insurance_number: p.insuranceNumber,
              photo_url: p.photoUrl,
              primary_doctor_id: p.primaryDoctorId,
            }}
            submitting={update.isPending}
            submitLabel="Save changes"
            onSubmit={onEdit}
            doctors={doctorsQ.data ?? []}
          />
        </DialogContent>
      </Dialog>

      {/* QR dialog */}
      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Patient QR code</DialogTitle>
            <DialogDescription>Scan to open patient record.</DialogDescription>
          </DialogHeader>
          <div className="grid place-items-center p-4 bg-white rounded-xl">
            <QRCodeSVG value={`${typeof window !== "undefined" ? window.location.origin : ""}/app/patients/${p.id}`}
                       size={220} level="M" includeMargin />
          </div>
          <div className="text-center font-mono text-xs text-muted-foreground">{p.mrn}</div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function KV({ label, value }: { label: string; value: any }) {
  return (
    <div className="mb-2 last:mb-0">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="text-sm mt-0.5">{value || <span className="text-muted-foreground">—</span>}</div>
    </div>
  );
}
function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="text-xs font-semibold uppercase tracking-[0.15em] text-emerald-600 mb-3">{title}</div>
      {children}
    </div>
  );
}

function ListTable({ rows, headers, empty, children }: { rows: any[]; headers: string[]; empty: string; children: (r: any) => React.ReactNode }) {
  if (rows.length === 0) return <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">{empty}</div>;
  return (
    <div className="rounded-2xl border border-border bg-card overflow-x-auto">
      <table className="hms-table min-w-[500px]">
        <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}>{children(r)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function PrescriptionsView({ consultations }: { consultations: any[] }) {
  const all = consultations.flatMap((c: any) => (c.prescriptions ?? []).map((p: any) => ({ ...p, date: c.createdAt, doctor: c.doctorName })));
  if (all.length === 0)
    return <div className="rounded-2xl border border-border bg-card p-12 text-center text-sm text-muted-foreground">No prescriptions yet.</div>;
  return (
    <div className="space-y-3">
      {consultations.map((c: any) => c.prescriptions?.length > 0 && (
        <div key={c.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="font-semibold text-sm">{c.chiefComplaint || "Consultation"}</div>
              <div className="text-xs text-muted-foreground">{c.doctorName} · {String(c.createdAt).slice(0, 10)}</div>
            </div>
            <Pill className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="space-y-1.5">
            {c.prescriptions.map((r: any, i: number) => (
              <div key={i} className="grid grid-cols-2 sm:grid-cols-4 gap-2 px-3 py-2 rounded-lg bg-muted/50 text-sm">
                <span className="font-semibold">{r.drug}</span>
                <span className="text-muted-foreground">{r.dose}</span>
                <span className="text-muted-foreground">{r.freq}</span>
                <span className="text-muted-foreground">{r.duration}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function DocumentsPanel({ patientId, docs }: { patientId: string; docs: any[] }) {
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState("report");
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    if (file.size > 4_000_000) { toast.error("File too large (max 4MB)"); return; }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await api.post(`/api/patients/${patientId}/documents`, {
          name: file.name, category,
          mime_type: file.type, size: file.size,
          data_url: reader.result,
        });
        toast.success("Document uploaded");
        qc.invalidateQueries({ queryKey: ["patient", patientId] });
      } catch (e: any) { toast.error(e.message); }
      finally { setUploading(false); }
    };
    reader.readAsDataURL(file);
  };
  const remove = async (docId: string) => {
    if (!confirm("Delete this document?")) return;
    await fetch(`/api/patients/${patientId}/documents/${docId}`, { method: "DELETE", credentials: "include" });
    qc.invalidateQueries({ queryKey: ["patient", patientId] });
  };
  const download = async (docId: string, name: string) => {
    const d = await api.get(`/api/patients/${patientId}/documents/${docId}`);
    const a = document.createElement("a"); a.href = d.dataUrl; a.download = name; a.click();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-wrap gap-3 items-center">
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-40" data-testid="doc-category"><SelectValue /></SelectTrigger>
          <SelectContent>
            {["report", "scan", "prescription", "insurance", "consent", "other"].map((c) =>
              <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <input ref={fileRef} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }} />
        <Button onClick={() => fileRef.current?.click()} disabled={uploading} data-testid="doc-upload-btn">
          {uploading ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : <Upload className="h-4 w-4 mr-1.5" />} Upload document
        </Button>
        <div className="text-xs text-muted-foreground">PDF, images or docs up to 4MB.</div>
      </div>

      {docs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <FileText className="h-8 w-8 mx-auto mb-3 text-emerald-500" />
          <div className="font-display text-lg font-semibold">No documents yet</div>
          <p className="mt-1 text-sm text-muted-foreground">Upload reports, scans or consents.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {docs.map((d: any) => (
            <div key={d.id} className="rounded-xl border border-border bg-card p-4 flex items-start gap-3" data-testid={`doc-${d.id}`}>
              <div className="h-10 w-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 grid place-items-center shrink-0">
                <FileText className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">{d.name}</div>
                <div className="text-xs text-muted-foreground flex gap-2 mt-1">
                  <Badge variant="outline" className="text-[10px]">{d.category}</Badge>
                  <span>{String(d.createdAt).slice(0, 10)}</span>
                </div>
                <div className="mt-2 flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => download(d.id, d.name)}><Download className="h-3.5 w-3.5" /></Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(d.id)} data-testid={`doc-del-${d.id}`}><Trash2 className="h-3.5 w-3.5 text-red-500" /></Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TimelinePanel({ patientId, events }: { patientId: string; events: any[] }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [saving, setSaving] = useState(false);

  const iconFor = (k: string) => {
    if (k === "consultation") return <Stethoscope className="h-3.5 w-3.5" />;
    if (k === "appointment") return <Clock className="h-3.5 w-3.5" />;
    if (k === "document") return <FileText className="h-3.5 w-3.5" />;
    if (k === "payment" || k === "billing") return <Receipt className="h-3.5 w-3.5" />;
    if (k === "status_change") return <Shield className="h-3.5 w-3.5" />;
    if (k === "registered") return <Plus className="h-3.5 w-3.5" />;
    return <MessageSquare className="h-3.5 w-3.5" />;
  };

  const addNote = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await api.post(`/api/patients/${patientId}/timeline`, { title, detail: detail || null });
      toast.success("Note added");
      setTitle(""); setDetail("");
      qc.invalidateQueries({ queryKey: ["patient", patientId] });
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="text-xs font-semibold uppercase tracking-[0.15em] text-emerald-600 mb-3">Add note</div>
        <div className="space-y-2">
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} data-testid="note-title" />
          <Textarea placeholder="Details (optional)" value={detail} onChange={(e) => setDetail(e.target.value)} rows={2} data-testid="note-detail" />
          <div className="flex justify-end">
            <Button onClick={addNote} disabled={saving || !title.trim()} data-testid="note-add-btn">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
            </Button>
          </div>
        </div>
      </div>

      {events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
          No timeline events yet.
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
          <ol className="relative border-s border-border ms-2 space-y-4">
            {events.map((e: any) => (
              <li key={e.id} className="ms-6" data-testid={`tl-${e.kind}`}>
                <span className="absolute -start-3 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 ring-4 ring-background">
                  {iconFor(e.kind)}
                </span>
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <div className="font-semibold text-sm">{e.title}</div>
                  <div className="text-xs text-muted-foreground">{new Date(e.at).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</div>
                </div>
                {e.detail && <div className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">{e.detail}</div>}
                {e.actorName && <div className="text-xs text-muted-foreground mt-1">by {e.actorName}</div>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
