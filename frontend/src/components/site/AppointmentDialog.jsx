import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronLeft, ChevronRight, CalendarDays, User, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DEPARTMENTS, DOCTORS } from "@/lib/data";
import { createAppointment } from "@/lib/api";

const STEPS = ["Department", "Doctor", "Schedule", "Details", "Confirm"];
const TIMES = ["09:30 AM", "10:30 AM", "11:30 AM", "12:30 PM", "3:00 PM", "4:00 PM", "5:00 PM", "6:00 PM"];

function nextDates(n = 7) {
  const out = [];
  const now = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    out.push(d);
  }
  return out;
}

export default function AppointmentDialog({ open, onOpenChange, preselectedDepartment }) {
  const [step, setStep] = useState(0);
  const [dept, setDept] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [info, setInfo] = useState({ patient_name: "", phone: "", email: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      setStep(0);
      setDoctor(null);
      setDate(null);
      setTime(null);
      setInfo({ patient_name: "", phone: "", email: "", notes: "" });
      setDone(false);
      setDept(preselectedDepartment || null);
      if (preselectedDepartment) setStep(1);
    }
  }, [open, preselectedDepartment]);

  const canNext = () => {
    if (step === 0) return !!dept;
    if (step === 1) return true; // doctor optional
    if (step === 2) return !!date && !!time;
    if (step === 3) return info.patient_name && info.phone;
    return true;
  };

  const submit = async () => {
    try {
      setLoading(true);
      await createAppointment({
        patient_name: info.patient_name,
        phone: info.phone,
        email: info.email || null,
        department: dept,
        doctor: doctor || null,
        preferred_date: date.toISOString().slice(0, 10),
        preferred_time: time,
        notes: info.notes || null,
      });
      setDone(true);
      setStep(4);
      toast.success("Appointment request received!");
    } catch (e) {
      toast.error("Could not book. Please try again or call us.");
    } finally {
      setLoading(false);
    }
  };

  const doctorsForDept = DOCTORS.filter(
    (d) =>
      !dept ||
      d.specialty.toLowerCase().includes(dept.toLowerCase().split(" ")[0]) ||
      true // keep all as fallback
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <div className="bg-gradient-to-br from-[#0057B8] to-[#003f87] text-white p-6">
          <DialogHeader>
            <DialogTitle className="text-white text-xl font-display">
              Book an Appointment
            </DialogTitle>
            <DialogDescription className="text-sky-100">
              5 quick steps to reserve your consultation.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2 shrink-0">
                <div
                  className={`w-7 h-7 rounded-full grid place-items-center text-xs font-semibold ${
                    i < step
                      ? "bg-emerald-500 text-white"
                      : i === step
                      ? "bg-white text-[#0057B8]"
                      : "bg-white/20 text-white"
                  }`}
                >
                  {i < step ? <Check className="w-3.5 h-3.5" /> : i + 1}
                </div>
                <span className="text-xs hidden sm:inline">{s}</span>
                {i < STEPS.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-white/50" />}
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 max-h-[62vh] overflow-y-auto">
          {step === 0 && (
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-300 mb-3">Choose department</div>
              <Select value={dept || ""} onValueChange={setDept}>
                <SelectTrigger data-testid="appt-dept-select" className="h-11">
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d.name} value={d.name}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DEPARTMENTS.slice(0, 9).map((d) => (
                  <button
                    key={d.name}
                    onClick={() => setDept(d.name)}
                    className={`text-left rounded-xl border p-3 text-sm transition-all ${
                      dept === d.name
                        ? "border-[#0057B8] bg-sky-50 dark:bg-sky-500/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-[#0057B8]/50"
                    }`}
                  >
                    <d.icon className="w-4 h-4 text-[#0057B8] dark:text-sky-400" />
                    <div className="mt-2 font-medium">{d.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-300 mb-3">
                Choose a doctor (optional)
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  onClick={() => setDoctor(null)}
                  className={`rounded-xl border p-3 text-left text-sm ${
                    !doctor
                      ? "border-[#0057B8] bg-sky-50 dark:bg-sky-500/10"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-[#0057B8] dark:text-sky-400" />
                  <div className="mt-2 font-medium">Any available doctor</div>
                  <div className="text-xs text-slate-500">We'll assign the earliest slot.</div>
                </button>
                {doctorsForDept.map((d) => (
                  <button
                    key={d.name}
                    onClick={() => setDoctor(d.name)}
                    className={`rounded-xl border p-3 text-left text-sm ${
                      doctor === d.name
                        ? "border-[#0057B8] bg-sky-50 dark:bg-sky-500/10"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <div className="font-medium">{d.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{d.specialty}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="text-sm text-slate-600 dark:text-slate-300 mb-3">Preferred date</div>
              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2">
                {nextDates(7).map((d, i) => {
                  const active = date && d.toDateString() === date.toDateString();
                  return (
                    <button
                      key={i}
                      onClick={() => setDate(d)}
                      data-testid={`appt-date-${i}`}
                      className={`rounded-xl border p-3 text-center ${
                        active
                          ? "border-[#0057B8] bg-[#0057B8] text-white"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div className="text-[10px] uppercase opacity-70">
                        {d.toLocaleDateString("en-IN", { weekday: "short" })}
                      </div>
                      <div className="font-display text-lg font-semibold">{d.getDate()}</div>
                      <div className="text-[10px] opacity-70">
                        {d.toLocaleDateString("en-IN", { month: "short" })}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 text-sm text-slate-600 dark:text-slate-300 mb-3">Preferred time</div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {TIMES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    data-testid={`appt-time-${t.replace(/[^a-z0-9]/gi, "")}`}
                    className={`rounded-full border py-2 text-sm ${
                      time === t
                        ? "border-[#0057B8] bg-[#0057B8] text-white"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Full name</label>
                <Input
                  data-testid="appt-name"
                  className="mt-1 h-11"
                  value={info.patient_name}
                  onChange={(e) => setInfo({ ...info, patient_name: e.target.value })}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Phone</label>
                  <Input
                    data-testid="appt-phone"
                    className="mt-1 h-11"
                    value={info.phone}
                    onChange={(e) => setInfo({ ...info, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Email (optional)</label>
                  <Input
                    data-testid="appt-email"
                    className="mt-1 h-11"
                    value={info.email}
                    onChange={(e) => setInfo({ ...info, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Symptoms / notes</label>
                <Textarea
                  data-testid="appt-notes"
                  className="mt-1"
                  rows={4}
                  value={info.notes}
                  onChange={(e) => setInfo({ ...info, notes: e.target.value })}
                />
              </div>
            </div>
          )}

          {step === 4 && done && (
            <div className="text-center py-6">
              <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 grid place-items-center">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
                Appointment requested!
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Our helpdesk will call you shortly on <strong>{info.phone}</strong> to confirm your slot with <strong>{doctor || "our next available doctor"}</strong> in the <strong>{dept}</strong> department.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 text-xs bg-sky-50 dark:bg-sky-500/10 text-[#0057B8] dark:text-sky-400 rounded-full px-3 py-1.5">
                <CalendarDays className="w-3.5 h-3.5" />
                {date?.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })} • {time}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between bg-slate-50 dark:bg-slate-900/60">
          {step > 0 && step < 4 ? (
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              data-testid="appt-back"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Back
            </Button>
          ) : (
            <div />
          )}
          {step < 3 && (
            <Button
              disabled={!canNext()}
              onClick={() => setStep((s) => s + 1)}
              data-testid="appt-next"
              className="bg-[#0057B8] hover:bg-[#003f87] text-white rounded-full px-6"
            >
              Continue <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          )}
          {step === 3 && (
            <Button
              disabled={!canNext() || loading}
              onClick={submit}
              data-testid="appt-submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-6"
            >
              <User className="w-4 h-4 mr-2" />
              {loading ? "Booking..." : "Confirm booking"}
            </Button>
          )}
          {step === 4 && (
            <Button
              onClick={() => onOpenChange(false)}
              data-testid="appt-close"
              className="bg-[#0057B8] hover:bg-[#003f87] text-white rounded-full px-6"
            >
              Done
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
