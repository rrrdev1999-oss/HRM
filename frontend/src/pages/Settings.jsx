import React, { useEffect, useState } from "react";
import api, { formatApiError } from "@/lib/api";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Loader2, Building2, Users, Package } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const [depts, setDepts] = useState([]);
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);
  const [openDept, setOpenDept] = useState(false);
  const [openSvc, setOpenSvc] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: "", code: "", description: "" });
  const [svcForm, setSvcForm] = useState({ name: "", category: "consultation", price: 0, department: "" });

  const load = () => {
    api.get("/departments").then((r) => setDepts(r.data));
    api.get("/services").then((r) => setServices(r.data));
    api.get("/users").then((r) => setUsers(r.data));
  };
  useEffect(() => { load(); }, []);

  const addDept = async () => {
    try { await api.post("/departments", deptForm); toast.success("Department added"); setOpenDept(false); setDeptForm({ name: "", code: "", description: "" }); load(); }
    catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
  };
  const addSvc = async () => {
    try { await api.post("/services", svcForm); toast.success("Service added"); setOpenSvc(false); setSvcForm({ name: "", category: "consultation", price: 0, department: "" }); load(); }
    catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
  };

  return (
    <div className="max-w-[1400px]">
      <div className="mb-6">
        <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Configuration</div>
        <h1 className="font-display text-3xl font-bold tracking-tight" data-testid="settings-title">Settings</h1>
      </div>

      <Tabs defaultValue="departments">
        <TabsList className="mb-4">
          <TabsTrigger value="departments" data-testid="tab-departments"><Building2 className="h-4 w-4 mr-1.5" /> Departments</TabsTrigger>
          <TabsTrigger value="services" data-testid="tab-services"><Package className="h-4 w-4 mr-1.5" /> Services & Pricing</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users"><Users className="h-4 w-4 mr-1.5" /> Team</TabsTrigger>
        </TabsList>

        <TabsContent value="departments">
          <div className="flex justify-between mb-3">
            <div className="text-sm text-muted-foreground">{depts.length} departments</div>
            <Dialog open={openDept} onOpenChange={setOpenDept}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="new-dept-btn" className="bg-emerald-600 hover:bg-emerald-700 text-white"><Plus className="h-4 w-4 mr-1" /> Add department</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New department</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Name</Label><Input data-testid="dept-name" value={deptForm.name} onChange={(e) => setDeptForm({...deptForm, name: e.target.value})} /></div>
                  <div><Label>Code</Label><Input data-testid="dept-code" value={deptForm.code} onChange={(e) => setDeptForm({...deptForm, code: e.target.value})} /></div>
                  <div><Label>Description</Label><Input value={deptForm.description} onChange={(e) => setDeptForm({...deptForm, description: e.target.value})} /></div>
                </div>
                <DialogFooter><Button data-testid="dept-save" onClick={addDept} disabled={!deptForm.name} className="bg-emerald-600 hover:bg-emerald-700 text-white">Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="hms-table">
              <thead><tr><th>Code</th><th>Name</th><th>Description</th></tr></thead>
              <tbody>
                {depts.map((d) => (
                  <tr key={d.id}><td className="font-mono text-xs">{d.code}</td><td className="font-semibold">{d.name}</td><td className="text-muted-foreground">{d.description || "—"}</td></tr>
                ))}
                {depts.length === 0 && <tr><td colSpan={3} className="text-center py-8 text-muted-foreground">No departments yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="services">
          <div className="flex justify-between mb-3">
            <div className="text-sm text-muted-foreground">{services.length} services</div>
            <Dialog open={openSvc} onOpenChange={setOpenSvc}>
              <DialogTrigger asChild>
                <Button size="sm" data-testid="new-svc-btn" className="bg-emerald-600 hover:bg-emerald-700 text-white"><Plus className="h-4 w-4 mr-1" /> Add service</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New service</DialogTitle></DialogHeader>
                <div className="space-y-3">
                  <div><Label>Name</Label><Input data-testid="svc-name" value={svcForm.name} onChange={(e) => setSvcForm({...svcForm, name: e.target.value})} /></div>
                  <div><Label>Category</Label>
                    <Select value={svcForm.category} onValueChange={(v) => setSvcForm({...svcForm, category: v})}>
                      <SelectTrigger data-testid="svc-cat"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="lab">Lab</SelectItem>
                        <SelectItem value="radiology">Radiology</SelectItem>
                        <SelectItem value="pharmacy">Pharmacy</SelectItem>
                        <SelectItem value="ipd">IPD</SelectItem>
                        <SelectItem value="procedure">Procedure</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Price (₹)</Label><Input data-testid="svc-price" type="number" value={svcForm.price} onChange={(e) => setSvcForm({...svcForm, price: Number(e.target.value)})} /></div>
                </div>
                <DialogFooter><Button data-testid="svc-save" onClick={addSvc} disabled={!svcForm.name} className="bg-emerald-600 hover:bg-emerald-700 text-white">Save</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="hms-table">
              <thead><tr><th>Name</th><th>Category</th><th className="text-right">Price</th></tr></thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id}>
                    <td className="font-semibold">{s.name}</td>
                    <td><Badge variant="outline" className="capitalize">{s.category}</Badge></td>
                    <td className="text-right tabular-nums font-semibold">₹{s.price.toLocaleString("en-IN")}</td>
                  </tr>
                ))}
                {services.length === 0 && <tr><td colSpan={3} className="text-center py-8 text-muted-foreground">No services yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <table className="hms-table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-xs font-semibold">{u.name?.[0]}</div>
                        <span className="font-semibold">{u.name}</span>
                      </div>
                    </td>
                    <td className="text-muted-foreground">{u.email}</td>
                    <td><Badge variant="outline" className="capitalize">{u.role?.replace("_", " ")}</Badge></td>
                    <td>{u.active === false ? <Badge className="bg-slate-100 text-slate-700">Inactive</Badge> : <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">Active</Badge>}</td>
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
