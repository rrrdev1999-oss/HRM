"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/services/api";
import { inr } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CreditCard, Loader2, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export default function BillingPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({
    patient_id: "", items: [{ service: "", qty: 1, unit_price: 0 }], tax_percent: 18, discount: 0, notes: "",
  });

  const inv = useQuery({ queryKey: ["invoices"], queryFn: () => api.get(`/api/invoices`) });
  const patients = useQuery({ queryKey: ["all-patients"], queryFn: () => api.get(`/api/patients`) });
  const services = useQuery({ queryKey: ["services"], queryFn: () => api.get(`/api/services`) });

  const setItem = (i: number, k: string, v: any) => setForm((f: any) => {
    const items = [...f.items]; items[i] = { ...items[i], [k]: v };
    return { ...f, items };
  });
  const addItem = () => setForm((f: any) => ({ ...f, items: [...f.items, { service: "", qty: 1, unit_price: 0 }] }));
  const removeItem = (i: number) => setForm((f: any) => ({ ...f, items: f.items.filter((_: any, x: number) => x !== i) }));

  const applySvc = (i: number, sid: string) => {
    const s = services.data?.find((x: any) => x.id === sid);
    if (s) setItem(i, "service", s.name), setItem(i, "unit_price", s.price);
  };

  const subtotal = form.items.reduce((s: number, i: any) => s + (Number(i.qty) * Number(i.unit_price)), 0);
  const tax = subtotal * form.tax_percent / 100;
  const total = subtotal + tax - form.discount;

  const create = useMutation({
    mutationFn: () => api.post("/api/invoices", form),
    onSuccess: () => {
      toast.success("Invoice created");
      qc.invalidateQueries({ queryKey: ["invoices"] });
      setOpen(false);
      setForm({ patient_id: "", items: [{ service: "", qty: 1, unit_price: 0 }], tax_percent: 18, discount: 0, notes: "" });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const pay = useMutation({
    mutationFn: async (row: any) => {
      const order = await api.post("/api/payments/create-order", { invoice_id: row.id });
      // MOCK — since Razorpay keys are placeholders
      return api.post("/api/payments/verify", {
        order_id: order.order_id,
        razorpay_order_id: order.order_id,
        razorpay_payment_id: `pay_mock_${Math.random().toString(36).slice(2, 10)}`,
        razorpay_signature: "mock",
        invoice_id: row.id,
      });
    },
    onSuccess: () => { toast.success("Payment recorded (test mode)"); qc.invalidateQueries({ queryKey: ["invoices"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Revenue Cycle</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight" data-testid="billing-title">Billing &amp; invoices</h1>
          <p className="text-sm text-muted-foreground mt-1">Consolidated bills, taxes and Razorpay payments (test mode).</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-invoice-btn"><Plus className="h-4 w-4 mr-1.5" /> New invoice</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create invoice</DialogTitle>
              <DialogDescription>Add services, apply tax and discount, then save.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Patient</Label>
                <Select value={form.patient_id} onValueChange={(v) => setForm({ ...form, patient_id: v })}>
                  <SelectTrigger data-testid="inv-patient"><SelectValue placeholder="Select patient" /></SelectTrigger>
                  <SelectContent>{patients.data?.map((p: any) => (<SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>))}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Line items</Label>
                <div className="space-y-2 mt-1">
                  {form.items.map((it: any, i: number) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-12 sm:col-span-5">
                        <Select value="" onValueChange={(v) => applySvc(i, v)}>
                          <SelectTrigger data-testid={`inv-svc-${i}`}><SelectValue placeholder={it.service || "Select service"} /></SelectTrigger>
                          <SelectContent>{services.data?.map((s: any) => (<SelectItem key={s.id} value={s.id}>{s.name} · ₹{s.price}</SelectItem>))}</SelectContent>
                        </Select>
                      </div>
                      <Input className="col-span-6 sm:col-span-3" placeholder="Service" value={it.service}
                             onChange={(e) => setItem(i, "service", e.target.value)} data-testid={`inv-svc-name-${i}`} />
                      <Input className="col-span-2 sm:col-span-1" type="number" min={1} value={it.qty}
                             onChange={(e) => setItem(i, "qty", Number(e.target.value))} data-testid={`inv-qty-${i}`} />
                      <Input className="col-span-3 sm:col-span-2" type="number" placeholder="Price" value={it.unit_price}
                             onChange={(e) => setItem(i, "unit_price", Number(e.target.value))} data-testid={`inv-price-${i}`} />
                      <Button variant="ghost" size="icon" className="col-span-1" onClick={() => removeItem(i)} data-testid={`inv-remove-${i}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addItem} data-testid="inv-add-line"><Plus className="h-4 w-4 mr-1" /> Add line</Button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Tax %</Label><Input type="number" value={form.tax_percent} onChange={(e) => setForm({ ...form, tax_percent: Number(e.target.value) })} /></div>
                <div><Label>Discount ₹</Label><Input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} /></div>
                <div className="p-3 rounded-lg bg-muted flex flex-col items-end justify-center">
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div className="font-display text-lg font-bold tabular-nums">{inr(total)}</div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button data-testid="inv-save-btn" onClick={() => create.mutate()}
                      disabled={!form.patient_id || form.items.length === 0 || create.isPending}>
                {create.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create invoice"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-x-auto">
        <table className="hms-table min-w-[900px]">
          <thead>
            <tr>
              <th>Invoice #</th><th>Patient</th>
              <th className="hidden md:table-cell">Date</th>
              <th className="hidden lg:table-cell">Subtotal</th>
              <th className="hidden lg:table-cell">Tax</th>
              <th>Total</th><th>Paid</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {inv.isLoading && <tr><td colSpan={9} className="py-4">Loading…</td></tr>}
            {!inv.isLoading && (inv.data?.length ?? 0) === 0 && <tr><td colSpan={9} className="text-center py-12 text-muted-foreground">No invoices yet.</td></tr>}
            {inv.data?.map((i: any) => (
              <motion.tr key={i.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid={`inv-row-${i.invoiceNo}`}>
                <td className="font-mono text-xs font-semibold">{i.invoiceNo}</td>
                <td>
                  <div className="font-semibold">{i.patientName}</div>
                  <div className="text-xs text-muted-foreground font-mono">{i.patientMrn}</div>
                </td>
                <td className="hidden md:table-cell text-muted-foreground">{String(i.createdAt).slice(0, 10)}</td>
                <td className="hidden lg:table-cell tabular-nums">{inr(i.subtotal)}</td>
                <td className="hidden lg:table-cell tabular-nums text-muted-foreground">{inr(i.tax)}</td>
                <td className="tabular-nums font-semibold">{inr(i.total)}</td>
                <td className="tabular-nums text-emerald-600">{inr(i.amountPaid)}</td>
                <td>
                  <Badge variant={i.status === "paid" ? "default" : i.status === "partial" ? "warning" : "destructive"}>
                    {i.status}
                  </Badge>
                </td>
                <td>
                  {i.status !== "paid" && (
                    <Button size="sm" variant="outline" data-testid={`pay-btn-${i.invoiceNo}`}
                            onClick={() => pay.mutate(i)} disabled={pay.isPending}>
                      <CreditCard className="h-3.5 w-3.5 mr-1" /> Pay
                    </Button>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
