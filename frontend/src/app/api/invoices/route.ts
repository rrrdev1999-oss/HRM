import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { invoices, patients } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { audit } from "@/lib/audit";
import { z } from "zod";

export async function GET() {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json([]);
    const rows = await db.select({
      id: invoices.id,
      invoiceNo: invoices.invoiceNo,
      patientId: invoices.patientId,
      items: invoices.items,
      subtotal: invoices.subtotal,
      tax: invoices.tax,
      taxPercent: invoices.taxPercent,
      discount: invoices.discount,
      total: invoices.total,
      amountPaid: invoices.amountPaid,
      status: invoices.status,
      currency: invoices.currency,
      createdAt: invoices.createdAt,
      patientName: patients.name,
      patientMrn: patients.mrn,
    }).from(invoices).leftJoin(patients, eq(invoices.patientId, patients.id))
      .where(eq(invoices.tenantId, user.tenantId)).orderBy(desc(invoices.createdAt)).limit(200);
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

const schema = z.object({
  patient_id: z.string().uuid(),
  items: z.array(z.object({ service: z.string(), qty: z.number(), unit_price: z.number() })).min(1),
  tax_percent: z.number().default(18),
  discount: z.number().default(0),
  notes: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0]?.message }, { status: 400 });
    const subtotal = parsed.data.items.reduce((s, i) => s + i.qty * i.unit_price, 0);
    const tax = subtotal * (parsed.data.tax_percent / 100);
    const total = Math.round((subtotal + tax - parsed.data.discount) * 100) / 100;
    const invoiceNo = `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const [row] = await db.insert(invoices).values({
      tenantId: user.tenantId,
      patientId: parsed.data.patient_id,
      invoiceNo,
      items: parsed.data.items,
      subtotal: Math.round(subtotal * 100) / 100,
      taxPercent: parsed.data.tax_percent,
      tax: Math.round(tax * 100) / 100,
      discount: parsed.data.discount,
      total,
      amountPaid: 0,
      status: "unpaid",
      currency: "INR",
      notes: parsed.data.notes || null,
      createdBy: user.id,
    }).returning();

    audit(user, "invoice.create", "invoice", row.id, { total });
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
