"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";
import { motion } from "framer-motion";

const STATUS_CLS: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  checked_in: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  in_progress: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300",
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  cancelled: "bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
  no_show: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
};

const schema = z.object({
  patient_id: z.string().uuid(),
  doctor_id: z.string().uuid(),
  department_id: z.string().optional(),
  scheduled_at: z.string().min(4),
  reason: z.string().optional(),
  mode: z.enum(["in_person", "telemedicine"]),
});

export default function AppointmentsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"today" | "upcoming" | "all">("today");
  const [open, setOpen] = useState(false);

  const params = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (filter === "today") return { date_from: today, date_to: today + "T23:59:59.999" };
    if (filter === "upcoming") return { date_from: new Date().toISOString() };
    return {};
  };
  const query = new URLSearchParams(params() as any).toString();

  const appts = useQuery({ queryKey: ["appts", filter], queryFn: () => api.get(`/api/appointments${query ? `?${query}` : ""}`) });
  const patients = useQuery({ queryKey: ["all-patients"], queryFn: () => api.get(`/api/patients`) });
  const doctors = useQuery({ queryKey: ["doctors"], queryFn: () => api.get(`/api/users?role=doctor`) });
  const depts = useQuery({ queryKey: ["depts"], queryFn: () => api.get(`/api/departments`) });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<any>({
    resolver: zodResolver(schema),
    defaultValues: { mode: "in_person" },
  });

  const create = useMutation({
    mutationFn: (data: any) => api.post("/api/appointments", data),
    onSuccess: () => {
      toast.success("Appointment booked");
      qc.invalidateQueries({ queryKey: ["appts"] });
      setOpen(false); reset({ mode: "in_person" });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: any) => api.patch(`/api/appointments/${id}/status`, { status }),
    onSuccess: () => { toast.success("Status updated"); qc.invalidateQueries({ queryKey: ["appts"] }); },
  });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Scheduling</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight" data-testid="appointments-title">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">Bookings, walk-ins &amp; the daily queue.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden">
            {(["today", "upcoming", "all"] as const).map((k) => (
              <button key={k} onClick={() => setFilter(k)} data-testid={`filter-${k}`}
                className={"px-3 py-1.5 text-sm font-medium capitalize " + (filter === k ? "bg-emerald-600 text-white" : "hover:bg-muted")}>
                {k}
              </button>
            ))}
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="new-appt-btn"><Plus className="h-4 w-4 mr-1.5" /> Book</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Book new appointment</DialogTitle>
                <DialogDescription>Select a patient and doctor, then pick a time.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-3 mt-2">
                <div>
                  <Label>Patient</Label>
                  <Select value={watch("patient_id") ?? ""} onValueChange={(v) => setValue("patient_id", v)}>
                    <SelectTrigger data-testid="new-appt-patient"><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent>
                      {patients.data?.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Doctor</Label>
                    <Select value={watch("doctor_id") ?? ""} onValueChange={(v) => setValue("doctor_id", v)}>
                      <SelectTrigger data-testid="new-appt-doctor"><SelectValue placeholder="Select doctor" /></SelectTrigger>
                      <SelectContent>{doctors.data?.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Department</Label>
                    <Select value={watch("department_id") ?? ""} onValueChange={(v) => setValue("department_id", v)}>
                      <SelectTrigger data-testid="new-appt-dept"><SelectValue placeholder="Optional" /></SelectTrigger>
                      <SelectContent>{depts.data?.map((d: any) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>Date &amp; time</Label>
                  <Input type="datetime-local" data-testid="new-appt-time" {...register("scheduled_at")} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <Label>Mode</Label>
                    <Select value={watch("mode")} onValueChange={(v) => setValue("mode", v as any)}>
                      <SelectTrigger data-testid="new-appt-mode"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="in_person">In-person</SelectItem>
                        <SelectItem value="telemedicine">Telemedicine</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Reason</Label>
                    <Input placeholder="Chief complaint" data-testid="new-appt-reason" {...register("reason")} />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit" data-testid="new-appt-save-btn" disabled={create.isPending}>
                    {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Book"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <table className="hms-table min-w-[720px]">
          <thead>
            <tr>
              <th>#</th><th>Time</th><th>Patient</th>
              <th className="hidden md:table-cell">Doctor</th>
              <th className="hidden lg:table-cell">Reason</th>
              <th className="hidden md:table-cell">Mode</th>
              <th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {appts.isLoading && <tr><td colSpan={8} className="py-4">Loading…</td></tr>}
            {!appts.isLoading && (appts.data?.length ?? 0) === 0 && (
              <tr><td colSpan={8} className="text-center py-12 text-muted-foreground">No appointments in this range.</td></tr>
            )}
            {appts.data?.map((a: any, idx: number) => (
              <motion.tr key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                data-testid={`appt-row-${a.id}`}>
                <td className="font-mono font-semibold">#{a.token}</td>
                <td className="tabular-nums">
                  {new Date(a.scheduledAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </td>
                <td>
                  <div className="font-semibold">{a.patientName}</div>
                  <div className="text-xs text-muted-foreground font-mono">{a.patientMrn}</div>
                </td>
                <td className="hidden md:table-cell">{a.doctorName}</td>
                <td className="hidden lg:table-cell text-muted-foreground">{a.reason ?? "—"}</td>
                <td className="hidden md:table-cell"><Badge variant="outline" className="text-xs">{a.mode === "telemedicine" ? "🎥 Telemed" : "In-person"}</Badge></td>
                <td>
                  <Select value={a.status} onValueChange={(v) => updateStatus.mutate({ id: a.id, status: v })}>
                    <SelectTrigger data-testid={`appt-status-${a.id}`} className={"h-8 w-[120px] border-0 " + (STATUS_CLS[a.status] ?? "")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["scheduled", "checked_in", "in_progress", "completed", "cancelled", "no_show"].map((s) => (
                        <SelectItem key={s} value={s} className="capitalize">{s.replace("_", " ")}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td>
                  <Link href={`/app/consultations/new?patient=${a.patientId}&appointment=${a.id}`}
                        data-testid={`appt-start-${a.id}`}
                        className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold whitespace-nowrap">
                    Start →
                  </Link>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
