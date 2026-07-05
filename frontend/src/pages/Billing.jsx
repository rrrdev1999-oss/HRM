import React, { useEffect, useState } from "react";
import api, { formatApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Loader2, Receipt, Trash2, IndianRupee, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const currency = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function Billing() {
  const [items, setItems] = useState(null);
  const [patients, setPatients] = useState([]);
  const [services, setServices] = useState([]);
  const [open, setOpen] = useState(false);
  const [payDialog, setPayDialog] = useState(null); // invoice
  const [form, setForm] = useState({ patient_id: "", items: [{ service: "", qty: 1, unit_price: 0 }], tax_percent: 18, discount: 0, notes: "" });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setItems(null);
    api.get("/invoices").then((r) => setItems(r.data)).catch(() => setItems([]));
  };
  useEffect(() => {
    load();
    api.get("/patients").then((r) => setPatients(r.data));
    api.get("/services").then((r) => setServices(r.data));
  }, []);

  const setItem = (i, k, v) => setForm((f) => {
    const items = [...f.items];
    items[i] = { ...items[i], [k]: v };
    return { ...f, items };
  });
  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, { service: "", qty: 1, unit_price: 0 }] }));
  const removeItem = (i) => setForm((f) => ({ ...f, items: f.items.filter((_, x) => x !== i) }));

  const applyService = (i, service_id) => {
    const s = services.find((x) => x.id === service_id);
    if (s) setForm((f) => {
      const items = [...f.items];
      items[i] = { ...items[i], service: s.name, unit_price: s.price };
      return { ...f, items };
    });
  };

  const subtotal = form.items.reduce((s, i) => s + (i.qty * i.unit_price), 0);
  const tax = subtotal * form.tax_percent / 100;
  const total = subtotal + tax - form.discount;

  const create = async () => {
    setSaving(true);
    try {
      await api.post("/invoices", form);
      toast.success("Invoice created");
      setOpen(false);
      setForm({ patient_id: "", items: [{ service: "", qty: 1, unit_price: 0 }], tax_percent: 18, discount: 0, notes: "" });
      load();
    } catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
    finally { setSaving(false); }
  };

  const payInvoice = async (inv) => {
    const { data: order } = await api.post("/payments/create-order", { invoice_id: inv.id });
    if (order.mock || order.key_id === "rzp_test_mock" || !order.key_id) {
      // Mock flow
      await api.post("/payments/verify", {
        order_id: order.order_id,
        razorpay_order_id: order.order_id,
        razorpay_payment_id: "pay_mock_" + Math.random().toString(36).slice(2, 10),
        razorpay_signature: "mock",
        invoice_id: inv.id,
      });
      toast.success("Payment recorded (test mode)");
      setPayDialog(null);
      load();
      return;
    }
    // Real Razorpay
    const ok = await loadRazorpay();
    if (!ok) return toast.error("Failed to load Razorpay");
    const rzp = new window.Razorpay({
      key: order.key_id, amount: order.amount, currency: "INR", order_id: order.order_id,
      name: "MediSuite", description: inv.invoice_no,
      handler: async (resp) => {
        try {
          await api.post("/payments/verify", { ...resp, invoice_id: inv.id });
          toast.success("Payment successful");
          setPayDialog(null);
          load();
        } catch (e) { toast.error(formatApiError(e.response?.data?.detail)); }
      },
    });
    rzp.open();
  };

  return (
    <div className="max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">Revenue Cycle</div>
          <h1 className="font-display text-3xl font-bold tracking-tight" data-testid="billing-title">Billing & invoices</h1>
          <p className="text-sm text-muted-foreground mt-1">Consolidated bills, taxes and Razorpay payments.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="new-invoice-btn" className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="h-4 w-4 mr-1.5" /> New invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle className="font-display">Create invoice</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <div>
                <Label>Patient</Label>
                <Select value={form.patient_id} onValueChange={(v) => setForm({...form, patient_id: v})}>
                  <SelectTrigger data-testid="inv-patient"><SelectValue placeholder="Select patient" /></SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (<SelectItem key={p.id} value={p.id}>{p.name} · {p.mrn}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Line items</Label>
                <div className="space-y-2 mt-1">
                  {form.items.map((it, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-5">
                        <Select value="" onValueChange={(v) => applyService(i, v)}>
                          <SelectTrigger data-testid={`inv-svc-${i}`}><SelectValue placeholder={it.service || "Select service"} /></SelectTrigger>
                          <SelectContent>
                            {services.map((s) => (<SelectItem key={s.id} value={s.id}>{s.name} · ₹{s.price}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                      <Input className="col-span-3" placeholder="Service" value={it.service} onChange={(e) => setItem(i, "service", e.target.value)} data-testid={`inv-svc-name-${i}`} />
                      <Input className="col-span-1" type="number" min="1" value={it.qty} onChange={(e) => setItem(i, "qty", Number(e.target.value))} data-testid={`inv-qty-${i}`} />
                      <Input className="col-span-2" type="number" placeholder="Price" value={it.unit_price} onChange={(e) => setItem(i, "unit_price", Number(e.target.value))} data-testid={`inv-price-${i}`} />
                      <Button variant="ghost" size="icon" onClick={() => removeItem(i)} data-testid={`inv-remove-${i}`}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                  <Button variant="outline" size="sm" onClick={addItem} data-testid="inv-add-line"><Plus className="h-4 w-4 mr-1" /> Add line item</Button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label>Tax %</Label><Input type="number" value={form.tax_percent} onChange={(e) => setForm({...form, tax_percent: Number(e.target.value)})} /></div>
                <div><Label>Discount ₹</Label><Input type="number" value={form.discount} onChange={(e) => setForm({...form, discount: Number(e.target.value)})} /></div>
                <div className="p-3 rounded-lg bg-muted flex flex-col items-end justify-center">
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div className="font-display text-lg font-bold tabular-nums">{currency(total)}</div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button data-testid="inv-save-btn" onClick={create} disabled={saving || !form.patient_id || form.items.length === 0}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create invoice"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="hms-table">
          <thead>
            <tr><th>Invoice #</th><th>Patient</th><th>Date</th><th>Subtotal</th><th>Tax</th><th>Total</th><th>Paid</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {items === null && <tr><td colSpan={9} className="py-4">Loading…</td></tr>}
            {items?.length === 0 && <tr><td colSpan={9} className="text-center py-12 text-muted-foreground">No invoices yet.</td></tr>}
            {items?.map((inv) => (
              <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} data-testid={`inv-row-${inv.invoice_no}`}>
                <td className="font-mono text-xs font-semibold">{inv.invoice_no}</td>
                <td>
                  <div className="font-semibold">{inv.patient_name}</div>
                  <div className="text-xs text-muted-foreground font-mono">{inv.patient_mrn}</div>
                </td>
                <td className="text-muted-foreground">{inv.created_at?.slice(0,10)}</td>
                <td className="tabular-nums">{currency(inv.subtotal)}</td>
                <td className="tabular-nums text-muted-foreground">{currency(inv.tax)}</td>
                <td className="tabular-nums font-semibold">{currency(inv.total)}</td>
                <td className="tabular-nums text-emerald-600">{currency(inv.amount_paid)}</td>
                <td>
                  <Badge className={
                    inv.status === "paid" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    : inv.status === "partial" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                    : "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300"
                  }>{inv.status}</Badge>
                </td>
                <td>
                  {inv.status !== "paid" && (
                    <Button size="sm" variant="outline" data-testid={`pay-btn-${inv.invoice_no}`} onClick={() => payInvoice(inv)}>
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
