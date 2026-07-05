import React, { useEffect, useState } from "react";
import api, { formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar as CalIcon, Loader2, Clock, User } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const STATUS_COLORS = {
  scheduled: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  checked_in: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  in_progress: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300",
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  cancelled: "bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300",
  no_show: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
};

export default function Appointments() {
  const [items, setItems] = useState(null);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [depts, setDepts] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patient_id: "", doctor_id: "", department_id: "", scheduled_at: "", reason: "", mode: "in_person" });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("today");

  const load = () => {
    setItems(null);
    const today = new Date().toISOString().slice(0, 10);
    const params = filter === "today" ? { date_from: today, date_to: today + "T23:59:59" } :
                   filter === "upcoming" ? { date_from: new Date().toISOString() } : {};
    api.get("/appointments", { params })
      .then((r) => setItems(r.data))
      .catch(() => setItems([]));
  };

  useEffect(() => {
    load();
    api.get("/patients").then((r) => setPatients(r.data));
    api.get("/users?role=doctor").then((r) => setDoctors(r.data));
    api.get("/departments").then((r) => setDepts(r.data));
    // eslint-disable-next-line
  }, [filter]);

  const create = async () => {
    setSaving(true);
    try {
      await api.post("/appointments", form);
      toast.success("Appointment booked");
      setOpen(false);
      setForm({ patient_id: "", doctor_id: "", department_id: "", scheduled_at: "", reason: "", mode: "in_person" });
      load();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    } finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      toast.success("Status updated");
      load();
    } catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
  };

  return (
    <div className="max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Scheduling</div>
          <h1 className="font-display text-3xl font-bold tracking-tight" data-testid="appointments-title">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">Bookings, walk-ins & the daily queue.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border overflow-hidden">
            {["today", "upcoming", "all"].map((k) => (
              <button key={k} onClick={() => setFilter(k)} data-testid={`filter-${k}`}
                className={"px-3 py-1.5 text-sm font-medium capitalize " + (filter === k ? "bg-emerald-600 text-white" : "hover:bg-muted")}>
                {k}
              </button>
            ))}
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="new-appt-btn" className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="h-4 w-4 mr-1.5" /> Book appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle className="font-display">Book new appointment</DialogTitle></DialogHeader>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div className="col-span-2">
                  <Label>Patient</Label>
                  <Select value={form.patient_id} onValueChange={(v) => setForm({...form, patient_id: v})}>
                    <SelectTrigger data-testid="new-appt-patient"><SelectValue placeholder="Select patient" /></SelectTrigger>
                    <SelectContent>
                      {patients.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Doctor</Label>
                  <Select value={form.doctor_id} onValueChange={(v) => setForm({...form, doctor_id: v})}>
                    <SelectTrigger data-testid="new-appt-doctor"><SelectValue placeholder="Select doctor" /></SelectTrigger>
                    <SelectContent>{doctors.map((d) => (<SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>))}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Department</Label>
                  <Select value={form.department_id} onValueChange={(v) => setForm({...form, department_id: v})}>
                    <SelectTrigger data-testid="new-appt-dept"><SelectValue placeholder="Optional" /></SelectTrigger>
                    <SelectContent>{depts.map((d) => (<SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>))}</SelectContent>
                  </Select>
                </div>
                <div className="col-span-2">
                  <Label>Date & time</Label>
                  <Input type="datetime-local" data-testid="new-appt-time"
                         value={form.scheduled_at} onChange={(e) => setForm({...form, scheduled_at: e.target.value})} />
                </div>
                <div>
                  <Label>Mode</Label>
                  <Select value={form.mode} onValueChange={(v) => setForm({...form, mode: v})}>
                    <SelectTrigger data-testid="new-appt-mode"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_person">In-person</SelectItem>
                      <SelectItem value="telemedicine">Telemedicine</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2"><Label>Reason</Label>
                  <Input data-testid="new-appt-reason" value={form.reason} onChange={(e) => setForm({...form, reason: e.target.value})} placeholder="Chief complaint / reason for visit" />
                </div>
              </div>
              <DialogFooter className="mt-4">
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button data-testid="new-appt-save-btn" onClick={create}
                        disabled={saving || !form.patient_id || !form.doctor_id || !form.scheduled_at}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Book"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="hms-table">
          <thead>
            <tr>
              <th>Token</th><th>Time</th><th>Patient</th><th>Doctor</th><th>Reason</th><th>Mode</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {items === null && [...Array(4)].map((_, i) => (<tr key={i}><td colSpan={8} className="py-4">Loading…</td></tr>))}
            {items?.length === 0 && <tr><td colSpan={8} className="text-center py-12 text-muted-foreground">No appointments in this range.</td></tr>}
            {items?.map((a, idx) => (
              <motion.tr key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.03 }}
                         data-testid={`appt-row-${a.id}`}>
                <td className="font-mono font-semibold">#{a.token}</td>
                <td className="tabular-nums">{new Date(a.scheduled_at).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td>
                  <div className="font-semibold">{a.patient_name}</div>
                  <div className="text-xs text-muted-foreground font-mono">{a.patient_mrn}</div>
                </td>
                <td>{a.doctor_name}</td>
                <td className="text-muted-foreground">{a.reason || "—"}</td>
                <td><Badge variant="outline" className="text-xs">{a.mode === "telemedicine" ? "🎥 Telemed" : "In-person"}</Badge></td>
                <td>
                  <Select value={a.status} onValueChange={(v) => updateStatus(a.id, v)}>
                    <SelectTrigger data-testid={`appt-status-${a.id}`} className={"h-8 w-32 border-0 " + (STATUS_COLORS[a.status] || "")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="checked_in">Checked in</SelectItem>
                      <SelectItem value="in_progress">In progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                      <SelectItem value="no_show">No-show</SelectItem>
                    </SelectContent>
                  </Select>
                </td>
                <td>
                  <Link to={`/app/consultations/new?patient=${a.patient_id}&appointment=${a.id}`}
                        data-testid={`appt-start-${a.id}`}
                        className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold">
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
