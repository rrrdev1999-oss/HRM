"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/services/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Building2, Package, Plus, Users } from "lucide-react";

export default function SettingsPage() {
  const qc = useQueryClient();

  const depts = useQuery({ queryKey: ["depts"], queryFn: () => api.get(`/api/departments`) });
  const svcs = useQuery({ queryKey: ["services"], queryFn: () => api.get(`/api/services`) });
  const users = useQuery({ queryKey: ["users"], queryFn: () => api.get(`/api/users`) });

  const [openDept, setOpenDept] = useState(false);
  const [openSvc, setOpenSvc] = useState(false);
  const [dept, setDept] = useState({ name: "", code: "", description: "" });
  const [svc, setSvc] = useState({ name: "", category: "consultation", price: 0 });

  const addDept = useMutation({
    mutationFn: () => api.post("/api/departments", dept),
    onSuccess: () => { toast.success("Department added"); qc.invalidateQueries({ queryKey: ["depts"] }); setOpenDept(false); setDept({ name: "", code: "", description: "" }); },
    onError: (e: any) => toast.error(e.message),
  });
  const addSvc = useMutation({
    mutationFn: () => api.post("/api/services", svc),
    onSuccess: () => { toast.success("Service added"); qc.invalidateQueries({ queryKey: ["services"] }); setOpenSvc(false); setSvc({ name: "", category: "consultation", price: 0 }); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="mb-6">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Configuration</div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight" data-testid="settings-title">Settings</h1>
      </div>

      <Tabs defaultValue="departments">
        <TabsList className="mb-4 w-full sm:w-auto">
          <TabsTrigger value="departments" data-testid="tab-departments"><Building2 className="h-4 w-4 mr-1.5" /> Departments</TabsTrigger>
          <TabsTrigger value="services" data-testid="tab-services"><Package className="h-4 w-4 mr-1.5" /> Services</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users"><Users className="h-4 w-4 mr-1.5" /> Team</TabsTrigger>
        </TabsList>

        <TabsContent value="departments">
          <div className="flex justify-between mb-3">
            <div className="text-sm text-muted-foreground">{depts.data?.length ?? 0} departments</div>
            <Dialog open={openDept} onOpenChange={setOpenDept}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="new-dept-btn"><Plus className="h-4 w-4 mr-1" /> Add</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New department</DialogTitle><DialogDescription>Add a hospital department.</DialogDescription></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Name</Label><Input data-testid="dept-name" value={dept.name} onChange={(e) => setDept({ ...dept, name: e.target.value })} /></div>
                  <div><Label>Code</Label><Input data-testid="dept-code" value={dept.code} onChange={(e) => setDept({ ...dept, code: e.target.value })} /></div>
                  <div><Label>Description</Label><Input value={dept.description} onChange={(e) => setDept({ ...dept, description: e.target.value })} /></div>
                </div>
                <DialogFooter><Button data-testid="dept-save" onClick={() => addDept.mutate()} disabled={!dept.name || !dept.code}>Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="rounded-2xl border border-border bg-card overflow-x-auto">
            <table className="hms-table min-w-[500px]">
              <thead><tr><th>Code</th><th>Name</th><th>Description</th></tr></thead>
              <tbody>
                {depts.data?.map((d: any) => (
                  <tr key={d.id}><td className="font-mono text-xs">{d.code}</td><td className="font-semibold">{d.name}</td><td className="text-muted-foreground">{d.description ?? "—"}</td></tr>
                ))}
                {(depts.data?.length ?? 0) === 0 && <tr><td colSpan={3} className="text-center py-8 text-muted-foreground">No departments.</td></tr>}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="services">
          <div className="flex justify-between mb-3">
            <div className="text-sm text-muted-foreground">{svcs.data?.length ?? 0} services</div>
            <Dialog open={openSvc} onOpenChange={setOpenSvc}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="new-svc-btn"><Plus className="h-4 w-4 mr-1" /> Add</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New service</DialogTitle><DialogDescription>Add a billable service with pricing.</DialogDescription></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Name</Label><Input data-testid="svc-name" value={svc.name} onChange={(e) => setSvc({ ...svc, name: e.target.value })} /></div>
                  <div>
                    <Label>Category</Label>
                    <Select value={svc.category} onValueChange={(v) => setSvc({ ...svc, category: v })}>
                      <SelectTrigger data-testid="svc-cat"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["consultation", "lab", "radiology", "pharmacy", "ipd", "procedure", "other"].map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Price (₹)</Label><Input data-testid="svc-price" type="number" value={svc.price} onChange={(e) => setSvc({ ...svc, price: Number(e.target.value) })} /></div>
                </div>
                <DialogFooter><Button data-testid="svc-save" onClick={() => addSvc.mutate()} disabled={!svc.name}>Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="rounded-2xl border border-border bg-card overflow-x-auto">
            <table className="hms-table min-w-[500px]">
              <thead><tr><th>Name</th><th>Category</th><th className="text-right">Price</th></tr></thead>
              <tbody>
                {svcs.data?.map((s: any) => (
                  <tr key={s.id}>
                    <td className="font-semibold">{s.name}</td>
                    <td><Badge variant="outline" className="capitalize">{s.category}</Badge></td>
                    <td className="text-right tabular-nums font-semibold">₹{Number(s.price).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
                {(svcs.data?.length ?? 0) === 0 && <tr><td colSpan={3} className="text-center py-8 text-muted-foreground">No services.</td></tr>}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <div className="rounded-2xl border border-border bg-card overflow-x-auto">
            <table className="hms-table min-w-[600px]">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
              <tbody>
                {users.data?.map((u: any) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-xs font-semibold">{u.name?.[0]}</div>
                        <span className="font-semibold">{u.name}</span>
                      </div>
                    </td>
                    <td className="text-muted-foreground">{u.email}</td>
                    <td><Badge variant="outline" className="capitalize">{u.role?.replace("_", " ")}</Badge></td>
                    <td>{u.active === false ? <Badge variant="secondary">Inactive</Badge> : <Badge>Active</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
