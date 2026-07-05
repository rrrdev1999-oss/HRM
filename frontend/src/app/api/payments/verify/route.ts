import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { payments, invoices } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { audit } from "@/lib/audit";

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const body = await req.json();
    const orderId = body.razorpay_order_id ?? body.order_id;
    const paymentId = body.razorpay_payment_id ?? `pay_mock_${Math.random().toString(36).slice(2, 10)}`;
    const invoiceId = body.invoice_id;

    const [pay] = await db.select().from(payments)
      .where(and(eq(payments.orderId, orderId), eq(payments.tenantId, user.tenantId!)))
      .limit(1);
    if (!pay) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    await db.update(payments).set({ status: "paid", paymentId }).where(eq(payments.id, pay.id));

    const [inv] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1);
    if (inv) {
      const newPaid = inv.amountPaid + pay.amount / 100;
      const status = newPaid >= inv.total ? "paid" : "partial";
      await db.update(invoices).set({ amountPaid: newPaid, status }).where(eq(invoices.id, inv.id));
    }
    audit(user, "payment.verify", "invoice", invoiceId, { amount: pay.amount / 100 });
    return NextResponse.json({ ok: true, status: "paid", mock: true });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
