import { NextResponse } from "next/server";
import { requireAuth, requireRole } from "@/auth";
import { db } from "@/db/client";
import { auditLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const user = await requireAuth();
    requireRole(user, "tenant_admin");
    const rows = await db.select().from(auditLogs)
      .where(user.tenantId ? eq(auditLogs.tenantId, user.tenantId) : eq(auditLogs.id, auditLogs.id))
      .orderBy(desc(auditLogs.at)).limit(200);
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
