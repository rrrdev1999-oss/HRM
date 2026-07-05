"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { usePatientList, useCreatePatient, useBulkDeactivate } from "@/features/patients/hooks";
import { PatientForm } from "@/features/patients/PatientForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowUpDown, ChevronLeft, ChevronRight, Columns, Download, Filter,
  Plus, Search, Trash2, UserX,
} from "lucide-react";

const ALL_COLS = [
  { key: "photo", label: "" },
  { key: "mrn", label: "MRN", sortable: true },
  { key: "name", label: "Patient", sortable: true },
  { key: "age", label: "Age" },
  { key: "gender", label: "Gender", sortable: true },
  { key: "bloodGroup", label: "Blood" },
  { key: "phone", label: "Mobile" },
  { key: "doctor", label: "Doctor" },
  { key: "status", label: "Status", sortable: true },
] as const;

const STATUS_CLS: Record<string, "default" | "warning" | "destructive" | "secondary"> = {
  active: "default", inactive: "secondary", deceased: "destructive",
};

const age = (dob?: string | null) => dob ? Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 86400_000)) : "—";

export default function PatientsListPage() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState(params.get("status") ?? "all");
  const [gender, setGender] = useState(params.get("gender") ?? "all");
  const [bloodGroup, setBloodGroup] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sort, setSort] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [visible, setVisible] = useState<Record<string, boolean>>(
    Object.fromEntries(ALL_COLS.map((c) => [c.key, true])),
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [openNew, setOpenNew] = useState(false);

  const list = usePatientList({
    q, page, pageSize, sort, order,
    status: status === "all" ? undefined : status,
    gender: gender === "all" ? undefined : gender,
    blood_group: bloodGroup === "all" ? undefined : bloodGroup,
  });
  const rows = list.data?.rows ?? [];
  const total = list.data?.total ?? 0;
  const pages = list.data?.pages ?? 1;

  const create = useCreatePatient();
  const bulkDeactivate = useBulkDeactivate();
  const doctorsQ = useQuery({ queryKey: ["doctors"], queryFn: () => api.get(`/api/users?role=doctor`) });

  const toggleSort = (key: string) => {
    if (sort === key) setOrder((o) => o === "asc" ? "desc" : "asc");
    else { setSort(key); setOrder("asc"); }
  };
  const toggleSelected = (id: string) => setSelected((s) => {
    const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n;
  });
  const allSelected = rows.length > 0 && rows.every((r: any) => selected.has(r.id));

  const exportCsv = () => {
    const qs = new URLSearchParams({ q, format: "csv" }).toString();
    window.location.href = `/api/patients/export?${qs}`;
  };
  const exportXlsx = async () => {
    const rows = await api.get(`/api/patients/export?format=json&q=${encodeURIComponent(q)}`);
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Patients");
    XLSX.writeFile(wb, `patients-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const onCreate = async (data: any) => {
    try {
      await create.mutateAsync(data);
      toast.success("Patient registered");
      setOpenNew(false);
    } catch (e: any) { toast.error(e.message ?? "Failed"); }
  };
  const onBulkDeactivate = async () => {
    if (selected.size === 0) return;
    if (!confirm(`Deactivate ${selected.size} patient(s)?`)) return;
    await bulkDeactivate.mutateAsync([...selected]);
    toast.success("Deactivated");
    setSelected(new Set());
  };

  return (
    <div className="max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Registry</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight" data-testid="patients-title">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your patient records — search, filter, export.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportCsv} data-testid="export-csv-btn"><Download className="h-3.5 w-3.5 mr-1" /> CSV</Button>
          <Button variant="outline" size="sm" onClick={exportXlsx} data-testid="export-xlsx-btn"><Download className="h-3.5 w-3.5 mr-1" /> Excel</Button>
          <Dialog open={openNew} onOpenChange={setOpenNew}>
            <DialogTrigger asChild><Button data-testid="new-patient-btn"><Plus className="h-4 w-4 mr-1.5" /> New patient</Button></DialogTrigger>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>Register new patient</DialogTitle>
                <DialogDescription>MRN is auto-generated. Draft saves automatically.</DialogDescription>
              </DialogHeader>
              <PatientForm onSubmit={onCreate} submitting={create.isPending} submitLabel="Register patient"
                doctors={doctorsQ.data ?? []} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filter bar */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="p-3 sm:p-4 border-b border-border bg-muted/30 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input data-testid="patients-search-input" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }}
              placeholder="Search by name, MRN, phone, email…" className="pl-9 h-9 border-transparent bg-background" />
          </div>
          <Button size="sm" variant="outline" onClick={() => setShowFilters((v) => !v)} data-testid="filters-toggle">
            <Filter className="h-3.5 w-3.5 mr-1" /> Filters
          </Button>
          <ColumnPicker visible={visible} setVisible={setVisible} />
          <div className="flex-1" />
          <div className="text-xs text-muted-foreground tabular-nums shrink-0" data-testid="patients-total">
            {list.isLoading ? "Loading…" : `${total} patient${total === 1 ? "" : "s"}`}
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 p-3 sm:p-4 border-b border-border overflow-hidden">
              <FilterSelect label="Status" value={status} setValue={(v) => { setStatus(v); setPage(1); }} testid="filter-status"
                options={[["all", "All"], ["active", "Active"], ["inactive", "Inactive"], ["deceased", "Deceased"]]} />
              <FilterSelect label="Gender" value={gender} setValue={(v) => { setGender(v); setPage(1); }} testid="filter-gender"
                options={[["all", "All"], ["male", "Male"], ["female", "Female"], ["other", "Other"]]} />
              <FilterSelect label="Blood group" value={bloodGroup} setValue={(v) => { setBloodGroup(v); setPage(1); }} testid="filter-bg"
                options={[["all", "All"], ...["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((b) => [b, b] as [string, string])]} />
              <FilterSelect label="Page size" value={String(pageSize)} setValue={(v) => setPageSize(Number(v))} testid="filter-size"
                options={[["10", "10 / page"], ["20", "20 / page"], ["50", "50 / page"], ["100", "100 / page"]]} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bulk actions */}
        {selected.size > 0 && (
          <div className="flex items-center justify-between px-4 py-2 bg-emerald-50 dark:bg-emerald-500/10 border-b border-emerald-200 dark:border-emerald-500/20 text-sm">
            <span className="font-semibold" data-testid="bulk-count">{selected.size} selected</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setSelected(new Set())}>Clear</Button>
              <Button size="sm" variant="destructive" onClick={onBulkDeactivate} data-testid="bulk-deactivate">
                <UserX className="h-3.5 w-3.5 mr-1" /> Deactivate
              </Button>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="hms-table">
            <thead>
              <tr>
                <th className="w-10">
                  <input type="checkbox" checked={allSelected}
                    onChange={(e) => setSelected(e.target.checked ? new Set(rows.map((r: any) => r.id)) : new Set())}
                    data-testid="select-all" aria-label="Select all" />
                </th>
                {ALL_COLS.filter((c) => visible[c.key]).map((c) => (
                  <th key={c.key} className={c.key === "phone" || c.key === "doctor" || c.key === "bloodGroup" ? "hidden md:table-cell" : ""}>
                    {(c as any).sortable ? (
                      <button className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => toggleSort(c.key)}
                              data-testid={`sort-${c.key}`}>
                        {c.label} <ArrowUpDown className="h-3 w-3" />
                      </button>
                    ) : c.label}
                  </th>
                ))}
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.isLoading && [...Array(6)].map((_, i) => (
                <tr key={i}><td colSpan={ALL_COLS.length + 2}><Skeleton className="h-8 w-full" /></td></tr>
              ))}
              {!list.isLoading && rows.length === 0 && (
                <tr><td colSpan={ALL_COLS.length + 2} className="text-center py-16">
                  <div className="text-muted-foreground text-sm">No patients match your filters.</div>
                  <button onClick={() => setOpenNew(true)} className="mt-2 text-emerald-600 hover:underline text-sm font-semibold">
                    Register a new patient
                  </button>
                </td></tr>
              )}
              {rows.map((p: any, idx: number) => (
                <motion.tr key={p.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.01 }}
                  data-testid={`patient-row-${p.mrn}`}
                  className={selected.has(p.id) ? "bg-emerald-50/40 dark:bg-emerald-500/5" : ""}>
                  <td><input type="checkbox" checked={selected.has(p.id)} onChange={() => toggleSelected(p.id)}
                             data-testid={`select-${p.mrn}`} aria-label={`Select ${p.name}`} /></td>
                  {visible.photo && (
                    <td>
                      <div className="h-9 w-9 rounded-full bg-muted overflow-hidden ring-1 ring-border grid place-items-center">
                        {p.photoUrl
                          ? <img src={p.photoUrl} alt={p.name} className="h-full w-full object-cover" />
                          : <span className="text-xs font-semibold">{p.name?.[0]?.toUpperCase()}</span>}
                      </div>
                    </td>
                  )}
                  {visible.mrn && <td className="font-mono text-xs">{p.mrn}</td>}
                  {visible.name && (
                    <td>
                      <Link href={`/app/patients/${p.id}`} className="font-semibold hover:text-emerald-600" data-testid={`patient-open-${p.mrn}`}>
                        {p.name}
                      </Link>
                      {p.email && <div className="text-xs text-muted-foreground truncate max-w-[220px]">{p.email}</div>}
                    </td>
                  )}
                  {visible.age && <td className="tabular-nums">{age(p.dob)}</td>}
                  {visible.gender && <td className="capitalize text-muted-foreground">{p.gender}</td>}
                  {visible.bloodGroup && (
                    <td className="hidden md:table-cell">
                      {p.bloodGroup && (
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300">{p.bloodGroup}</span>
                      )}
                    </td>
                  )}
                  {visible.phone && <td className="hidden md:table-cell tabular-nums text-muted-foreground">{p.phone ?? "—"}</td>}
                  {visible.doctor && <td className="hidden md:table-cell text-muted-foreground">{p.doctorName ?? "—"}</td>}
                  {visible.status && <td><Badge variant={STATUS_CLS[p.status] ?? "outline"}>{p.status}</Badge></td>}
                  <td>
                    <Link href={`/app/patients/${p.id}`} className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold whitespace-nowrap">Open →</Link>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
            <div className="text-xs text-muted-foreground">
              Page {page} of {pages} — showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
            </div>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(1)}>«</Button>
              <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} data-testid="pg-prev">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} data-testid="pg-next">
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline" disabled={page >= pages} onClick={() => setPage(pages)}>»</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function FilterSelect({ label, value, setValue, options, testid }: { label: string; value: string; setValue: (v: string) => void; options: [string, string][]; testid?: string }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</label>
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger className="mt-1 h-9" data-testid={testid}><SelectValue /></SelectTrigger>
        <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

function ColumnPicker({ visible, setVisible }: { visible: Record<string, boolean>; setVisible: (v: any) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <Button size="sm" variant="outline" onClick={() => setOpen((v) => !v)} data-testid="columns-toggle">
        <Columns className="h-3.5 w-3.5 mr-1" /> Columns
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute z-50 top-full mt-1 right-0 w-52 rounded-lg border border-border bg-popover shadow-lg p-2">
            {ALL_COLS.filter((c) => c.label).map((c) => (
              <label key={c.key} className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted cursor-pointer text-sm">
                <input type="checkbox" checked={visible[c.key] ?? true}
                  onChange={(e) => setVisible((v: any) => ({ ...v, [c.key]: e.target.checked }))}
                  data-testid={`col-${c.key}`} />
                <span>{c.label}</span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
