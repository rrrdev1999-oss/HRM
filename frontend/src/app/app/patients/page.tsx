"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams, useRouter } from "next/navigation";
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
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Loader2, Plus, Search } from "lucide-react";

const schema = z.object({
  name: z.string().min(2),
  gender: z.enum(["male", "female", "other"]),
  dob: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  blood_group: z.string().optional(),
  allergies: z.string().optional(),
});

export default function PatientsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const initialQ = params.get("q") ?? "";
  const [q, setQ] = useState(initialQ);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ["patients", q],
    queryFn: () => api.get(`/api/patients${q ? `?q=${encodeURIComponent(q)}` : ""}`),
  });

  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm<any>({
    resolver: zodResolver(schema), defaultValues: { gender: "male" },
  });

  const create = useMutation({
    mutationFn: (data: any) =>
      api.post("/api/patients", {
        ...data,
        allergies: (data.allergies ?? "").split(",").map((s: string) => s.trim()).filter(Boolean),
      }),
    onSuccess: () => {
      toast.success("Patient registered");
      qc.invalidateQueries({ queryKey: ["patients"] });
      setOpen(false); reset({ gender: "male" });
    },
    onError: (e: any) => toast.error(e.message ?? "Failed"),
  });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Registry</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight" data-testid="patients-title">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">Search and manage your patient records.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-patient-btn"><Plus className="h-4 w-4 mr-1.5" /> New patient</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register new patient</DialogTitle>
              <DialogDescription>An MRN will be auto-generated on save.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-3 mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2"><Label>Full name</Label><Input data-testid="new-patient-name" {...register("name")} /></div>
                <div>
                  <Label>Gender</Label>
                  <Select value={watch("gender")} onValueChange={(v) => setValue("gender", v)}>
                    <SelectTrigger data-testid="new-patient-gender"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>DOB</Label><Input type="date" data-testid="new-patient-dob" {...register("dob")} /></div>
                <div><Label>Phone</Label><Input data-testid="new-patient-phone" {...register("phone")} /></div>
                <div><Label>Email</Label><Input data-testid="new-patient-email" {...register("email")} /></div>
                <div><Label>Blood group</Label><Input placeholder="O+, A-" data-testid="new-patient-bg" {...register("blood_group")} /></div>
                <div><Label>Allergies (comma-sep)</Label><Input data-testid="new-patient-allergies" {...register("allergies")} /></div>
                <div className="sm:col-span-2"><Label>Address</Label><Input data-testid="new-patient-address" {...register("address")} /></div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" data-testid="new-patient-save-btn" disabled={isSubmitting || create.isPending}>
                  {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register patient"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 px-3 sm:px-4 py-3 border-b border-border bg-muted/30">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input data-testid="patients-search-input" value={q}
                   onChange={(e) => { setQ(e.target.value); router.replace(e.target.value ? `?q=${encodeURIComponent(e.target.value)}` : "?"); }}
                   placeholder="Search by name, MRN, phone, email…"
                   className="pl-9 h-9 border-transparent bg-background" />
          </div>
          <div className="text-xs text-muted-foreground tabular-nums shrink-0">
            {isLoading ? "Loading…" : `${patients.length} patient${patients.length === 1 ? "" : "s"}`}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="hms-table">
            <thead>
              <tr>
                <th>MRN</th><th>Name</th>
                <th className="hidden sm:table-cell">Gender</th>
                <th className="hidden md:table-cell">Phone</th>
                <th className="hidden lg:table-cell">Blood</th>
                <th className="hidden xl:table-cell">Allergies</th>
                <th className="hidden md:table-cell">Registered</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {isLoading && [...Array(4)].map((_, i) => (
                <tr key={i}><td colSpan={8}><Skeleton className="h-8 w-full" /></td></tr>
              ))}
              {!isLoading && patients.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-muted-foreground">
                  No patients yet. <button onClick={() => setOpen(true)} className="text-emerald-600 hover:underline">Register first patient</button>.
                </td></tr>
              )}
              {patients.map((p: any, idx: number) => (
                <motion.tr key={p.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.02 }} data-testid={`patient-row-${p.mrn}`}>
                  <td className="font-mono text-xs">{p.mrn}</td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-muted grid place-items-center text-xs font-semibold">{p.name?.[0]}</div>
                      <div className="font-semibold">{p.name}</div>
                    </div>
                  </td>
                  <td className="capitalize text-muted-foreground hidden sm:table-cell">{p.gender}</td>
                  <td className="tabular-nums text-muted-foreground hidden md:table-cell">{p.phone ?? "—"}</td>
                  <td className="hidden lg:table-cell">
                    <span className="text-xs font-mono px-1.5 py-0.5 rounded bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300">
                      {p.bloodGroup ?? p.blood_group ?? "—"}
                    </span>
                  </td>
                  <td className="hidden xl:table-cell text-xs text-muted-foreground">
                    {p.allergies?.length ? p.allergies.slice(0, 2).join(", ") + (p.allergies.length > 2 ? ` +${p.allergies.length - 2}` : "") : "—"}
                  </td>
                  <td className="hidden md:table-cell text-xs text-muted-foreground">{String(p.createdAt ?? "").slice(0, 10)}</td>
                  <td>
                    <Link href={`/app/patients/${p.id}`} data-testid={`patient-open-${p.mrn}`} className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold">Open →</Link>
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
