import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api, { formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Filter, Loader2, User } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function Patients() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", gender: "male", dob: "", phone: "", email: "", address: "", blood_group: "", allergies: "" });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setItems(null);
    api.get("/patients", { params: q ? { q } : {} })
      .then((r) => setItems(r.data))
      .catch(() => setItems([]));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [q]);

  const create = async () => {
    setSaving(true);
    try {
      const payload = { ...form, allergies: form.allergies.split(",").map((a) => a.trim()).filter(Boolean) };
      await api.post("/patients", payload);
      toast.success("Patient registered");
      setOpen(false);
      setForm({ name: "", gender: "male", dob: "", phone: "", email: "", address: "", blood_group: "", allergies: "" });
      load();
    } catch (e) {
      toast.error(formatApiError(e.response?.data?.detail));
    } finally { setSaving(false); }
  };

  return (
    <div className="max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Registry</div>
          <h1 className="font-display text-3xl font-bold tracking-tight" data-testid="patients-title">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">Search and manage your patient records.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-patient-btn" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="h-4 w-4 mr-1.5" /> New patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle className="font-display">Register new patient</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <div className="col-span-2"><Label>Full name</Label><Input data-testid="new-patient-name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} /></div>
              <div><Label>Gender</Label>
                <Select value={form.gender} onValueChange={(v) => setForm({...form, gender: v})}>
                  <SelectTrigger data-testid="new-patient-gender"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>DOB</Label><Input type="date" data-testid="new-patient-dob" value={form.dob} onChange={(e) => setForm({...form, dob: e.target.value})} /></div>
              <div><Label>Phone</Label><Input data-testid="new-patient-phone" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} /></div>
              <div><Label>Email</Label><Input data-testid="new-patient-email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} /></div>
              <div><Label>Blood group</Label><Input data-testid="new-patient-bg" placeholder="O+, A-, ..." value={form.blood_group} onChange={(e) => setForm({...form, blood_group: e.target.value})} /></div>
              <div><Label>Allergies (comma)</Label><Input data-testid="new-patient-allergies" value={form.allergies} onChange={(e) => setForm({...form, allergies: e.target.value})} /></div>
              <div className="col-span-2"><Label>Address</Label><Input data-testid="new-patient-address" value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} /></div>
            </div>
            <DialogFooter className="mt-4">
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button data-testid="new-patient-save-btn" onClick={create} disabled={saving || !form.name} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register patient"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-muted/30">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input data-testid="patients-search-input" placeholder="Search by name, MRN, phone, email…"
                   value={q} onChange={(e) => { setQ(e.target.value); setParams(e.target.value ? { q: e.target.value } : {}); }}
                   className="pl-9 h-9 border-transparent bg-background" />
          </div>
          <div className="text-xs text-muted-foreground tabular-nums">
            {items === null ? "Loading…" : `${items.length} patient${items.length === 1 ? "" : "s"}`}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="hms-table">
            <thead>
              <tr>
                <th>MRN</th>
                <th>Name</th>
                <th>Gender</th>
                <th>Phone</th>
                <th>Blood</th>
                <th>Allergies</th>
                <th>Registered</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items === null && [...Array(5)].map((_, i) => (
                <tr key={i}><td colSpan={8}><Skeleton className="h-8 w-full" /></td></tr>
              ))}
              {items?.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-muted-foreground">
                  No patients yet. <button onClick={() => setOpen(true)} className="text-emerald-600 hover:underline">Register first patient</button>.
                </td></tr>
              )}
              {items?.map((p, idx) => (
                <motion.tr key={p.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.02 }}
                           data-testid={`patient-row-${p.mrn}`}>
                  <td className="font-mono text-xs">{p.mrn}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-muted grid place-items-center text-xs font-semibold">{p.name?.[0]}</div>
                      <div className="font-semibold">{p.name}</div>
                    </div>
                  </td>
                  <td className="capitalize text-muted-foreground">{p.gender}</td>
                  <td className="tabular-nums text-muted-foreground">{p.phone || "—"}</td>
                  <td><span className="text-xs font-mono px-1.5 py-0.5 rounded bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300">{p.blood_group || "—"}</span></td>
                  <td className="text-xs text-muted-foreground">
                    {p.allergies?.length ? p.allergies.slice(0,2).join(", ") + (p.allergies.length > 2 ? ` +${p.allergies.length - 2}` : "") : "—"}
                  </td>
                  <td className="text-xs text-muted-foreground">{p.created_at?.slice(0,10)}</td>
                  <td>
                    <Link to={`/app/patients/${p.id}`} data-testid={`patient-open-${p.mrn}`} className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold">Open →</Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
