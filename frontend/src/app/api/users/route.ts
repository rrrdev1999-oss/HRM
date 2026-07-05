import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { and, eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json([]);
    const url = new URL(req.url);
    const role = url.searchParams.get("role");
    const where = role
      ? and(eq(users.tenantId, user.tenantId), eq(users.role, role))
      : eq(users.tenantId, user.tenantId);
    const rows = await db.select({
      id: users.id, email: users.email, name: users.name, role: users.role,
      phone: users.phone, active: users.active, createdAt: users.createdAt,
    }).from(users).where(where);
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
