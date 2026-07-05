import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { invoices, payments } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { audit } from "@/lib/audit";

// Razorpay is placeholder — MOCK flow
export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    const { invoice_id } = await req.json();
    const [inv] = await db.select().from(invoices)
      .where(and(eq(invoices.id, invoice_id), eq(invoices.tenantId, user.tenantId!)))
      .limit(1);
    if (!inv) return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    const remaining = inv.total - inv.amountPaid;
    if (remaining <= 0) return NextResponse.json({ error: "Invoice already paid" }, { status: 400 });
    const amount = Math.round(remaining * 100);
    const orderId = `order_mock_${Math.random().toString(36).slice(2, 12)}`;

    await db.insert(payments).values({
      tenantId: user.tenantId!,
      invoiceId: inv.id,
      orderId,
      amount,
      currency: "INR",
      status: "created",
      mode: "mock",
    });
    audit(user, "payment.order_created", "invoice", inv.id, { amount });
    return NextResponse.json({ order_id: orderId, amount, currency: "INR", key_id: "rzp_test_mock", mock: true });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
